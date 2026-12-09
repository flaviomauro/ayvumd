// Talks to an application started for a test through the debugging protocol of Chromium (the
// same one its developer tools use): records which code runs in its web pages, and puts its
// window at a place on screen.
//
// It is used on the throwaway VS Code that runs the integration tests. To see what the editor
// pages executed, a debugging port is opened by that instance only, on this machine only
// (127.0.0.1), and closes with it. To place its window no port is opened: the protocol goes
// through two pipes that only the script that started the instance holds.
import net from 'node:net';

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** A port that is free right now. */
export function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

/** What is asked of an application and what it answers, whatever carries the messages. */
class Connection {
  /** @param {(text: string) => void} write  hands a message to the application */
  constructor(write) {
    this.write = write;
    this.sequence = 0;
    this.waiting = new Map();
    /** Receives what the application sends without being asked. */
    this.onEvent = () => undefined;
    this.closed = false;
  }

  /** A message of the application arrived. */
  receive(text) {
    const message = JSON.parse(text);
    if (message.id === undefined) {
      this.onEvent(message);
      return;
    }
    const waiter = this.waiting.get(message.id);
    this.waiting.delete(message.id);
    if (!waiter) return;
    if (message.error) waiter.reject(new Error(message.error.message));
    else waiter.resolve(message.result);
  }

  /** Nothing more will arrive: whoever waits for an answer is told. */
  ended() {
    this.closed = true;
    for (const waiter of this.waiting.values()) waiter.reject(new Error('The debugging connection closed.'));
    this.waiting.clear();
  }

  /** Rejects when no answer comes in time: a page that went away never answers. */
  send(method, params = {}, sessionId = undefined, timeout = 5000) {
    if (this.closed) return Promise.reject(new Error('The debugging connection closed.'));
    const id = ++this.sequence;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiting.delete(id);
        reject(new Error(`No answer to ${method}.`));
      }, timeout);
      const settle = (finish) => (value) => {
        clearTimeout(timer);
        finish(value);
      };
      this.waiting.set(id, { resolve: settle(resolve), reject: settle(reject) });
      this.write(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
    });
  }
}

/** A connection through the debugging port of an application, and what closes it. */
function throughPort(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    socket.addEventListener(
      'open',
      () => {
        const connection = new Connection((text) => socket.send(text));
        socket.addEventListener('message', (event) => connection.receive(String(event.data)));
        socket.addEventListener('close', () => connection.ended());
        resolve({ connection, close: () => socket.close() });
      },
      { once: true },
    );
    socket.addEventListener('error', () => reject(new Error('Could not connect to the debugging port.')), { once: true });
  });
}

/**
 * A connection through the two pipes of an application started with `--remote-debugging-pipe`
 * by a program that gave it five files instead of the usual three: the application reads what
 * it is asked from the fourth and answers on the fifth, each message followed by a zero byte.
 * No port is opened, so nothing else on the machine can talk to the application this way. The
 * connection lasts as long as the application.
 */
function throughPipes(child) {
  const [, , , asked, answered] = child.stdio;
  const connection = new Connection((text) => asked.write(`${text}\0`));
  let pending = '';
  answered.setEncoding('utf8');
  answered.on('data', (chunk) => {
    pending += chunk;
    for (let end = pending.indexOf('\0'); end >= 0; end = pending.indexOf('\0')) {
      const text = pending.slice(0, end);
      pending = pending.slice(end + 1);
      connection.receive(text);
    }
  });
  answered.on('close', () => connection.ended());
  // Writing to an application that is gone fails: there is no one left to ask.
  for (const pipe of [asked, answered]) pipe.on('error', () => connection.ended());
  return connection;
}

async function browserAddress(port, timeout) {
  const deadline = Date.now() + timeout;
  for (;;) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      const { webSocketDebuggerUrl } = await response.json();
      if (webSocketDebuggerUrl) return webSocketDebuggerUrl;
    } catch {
      // not listening yet
    }
    if (Date.now() > deadline) throw new Error('The application did not open its debugging port.');
    await pause(100);
  }
}

/**
 * What a page looks like from the inside, in one line: whether it is visible and loaded, the
 * state of its service worker, and for each frame in it the files that arrived and whether the
 * editor was built. Evaluated in the page when a journal is kept.
 */
const PORTRAIT = `JSON.stringify({
  visibility: document.visibilityState,
  state: document.readyState,
  worker: navigator.serviceWorker && navigator.serviceWorker.controller ? navigator.serviceWorker.controller.state : null,
  frames: [...document.querySelectorAll('iframe')].map((frame) => {
    const inner = frame.contentDocument;
    if (!inner) return frame.id + ': unreachable';
    const files = inner.defaultView.performance.getEntriesByType('resource')
      .map((entry) => entry.name.split('/').pop().slice(0, 24) + '@' + Math.round(entry.startTime) + '-' + Math.round(entry.responseEnd));
    return frame.id + ': ' + inner.readyState + ', attempt ' + (inner.body && inner.body.dataset.attempt) +
      ', ' + inner.scripts.length + ' scripts, editor ' + (inner.querySelector('.cm-editor') ? 'built' : 'missing') +
      ', files ' + files.join(' ');
  }),
})`;

/** Turns the events a page sends, once asked to tell what it does, into lines of the journal. */
function journalLine({ method, params, sessionId }) {
  switch (method) {
    case 'Runtime.consoleAPICalled':
      return `console ${sessionId} ${params.type}: ${params.args.map((arg) => arg.value ?? arg.description ?? arg.type).join(' ').slice(0, 400)}`;
    case 'Runtime.exceptionThrown':
      return `exception ${sessionId}: ${(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text ?? '').slice(0, 400)}`;
    case 'Log.entryAdded':
      return `log ${sessionId} ${params.entry.level}: ${params.entry.text.slice(0, 300)} ${params.entry.url ?? ''}`;
    case 'Network.requestWillBeSent':
      return `request ${sessionId} ${params.requestId} ${params.request.url.slice(-60)}`;
    case 'Network.responseReceived':
      return `response ${sessionId} ${params.requestId} ${params.response.status}${params.response.fromServiceWorker ? ' from the service worker' : ''}`;
    case 'Network.loadingFailed':
      return `failed ${sessionId} ${params.requestId} ${params.errorText}${params.canceled ? ' (canceled)' : ''}`;
    default:
      return null;
  }
}

/**
 * Starts recording in every embedded page (frame) the application opens from now on, before the
 * page runs anything.
 *
 * @param {number} port  debugging port the application was started with
 * @param {(scripts: object[]) => void} onReport  receives what ran since the previous report
 * @param {object} [options]
 * @param {number} [options.interval]  milliseconds between two collections
 * @param {(line: string) => void} [options.journal]  when given, receives a line for everything
 *   that happens to the pages and their service worker: what they print, the files they ask
 *   for, what they look like inside. It is what tells why a page did not start.
 * @returns {Promise<{report(): Promise<void>, stop(): Promise<void>}>}
 */
export async function recordFrames(port, onReport, { interval = 400, timeout = 30_000, journal = null } = {}) {
  const { connection, close } = await throughPort(await browserAddress(port, timeout));
  const note = journal ?? (() => undefined);
  const recording = new Set();
  // New pages wait until told to go on, so that recording starts before their first script.
  const attach = { autoAttach: true, waitForDebuggerOnStart: true, flatten: true };

  const begin = async (sessionId, type) => {
    try {
      if (journal && (type === 'iframe' || type === 'service_worker')) {
        for (const domain of ['Runtime', 'Log', 'Network']) connection.send(`${domain}.enable`, {}, sessionId).catch(() => undefined);
      }
      if (type === 'iframe') {
        await connection.send('Profiler.enable', {}, sessionId, 2000);
        await connection.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true }, sessionId, 2000);
        recording.add(sessionId);
      }
    } catch (error) {
      note(`not recorded ${sessionId}: ${error.message}`);
    } finally {
      // Whatever happened above, the page must not be left waiting.
      connection.send('Runtime.runIfWaitingForDebugger', {}, sessionId).catch((error) => note(`not resumed ${sessionId}: ${error.message}`));
    }
    // Frames are found through the page that contains them. Other kinds of target have none.
    connection.send('Target.setAutoAttach', attach, sessionId).catch(() => undefined);
  };

  connection.onEvent = (message) => {
    if (message.method === 'Target.attachedToTarget') {
      const { sessionId, targetInfo } = message.params;
      note(`attached ${sessionId} ${targetInfo.type} ${targetInfo.url}`);
      void begin(sessionId, targetInfo.type);
    } else if (message.method === 'Target.detachedFromTarget') {
      note(`detached ${message.params.sessionId}`);
      recording.delete(message.params.sessionId);
    } else if (journal) {
      const line = journalLine(message);
      if (line) journal(line);
    }
  };
  await connection.send('Target.setAutoAttach', attach);

  const portraits = new Map();
  const collect = async () => {
    for (const sessionId of [...recording]) {
      if (journal) {
        const portrait = await connection
          .send('Runtime.evaluate', { expression: PORTRAIT, returnByValue: true }, sessionId, 2000)
          .then(({ result }) => String(result.value), (error) => `unknown (${error.message})`);
        if (portraits.get(sessionId) !== portrait) {
          portraits.set(sessionId, portrait);
          journal(`page ${sessionId}: ${portrait}`);
        }
      }
      try {
        // Hands over what ran since the last time and starts counting again.
        const { result } = await connection.send('Profiler.takePreciseCoverage', {}, sessionId);
        onReport(result);
      } catch (error) {
        note(`gone ${sessionId}: ${error.message}`);
        recording.delete(sessionId);
      }
    }
  };

  let running = null;
  let next = null;
  /** One collection at a time; whoever asks during one gets another, right after it. */
  const report = () => {
    if (!running) {
      running = collect().finally(() => {
        running = null;
      });
      return running;
    }
    next ??= running.then(() => {
      next = null;
      return report();
    });
    return next;
  };
  const timer = setInterval(() => {
    if (!running) void report();
  }, interval);

  return {
    /** Collects now, without waiting for the next turn of the timer. */
    report,
    async stop() {
      clearInterval(timer);
      await report();
      close();
    },
  };
}

/**
 * Records where the processor time of every embedded page (frame) the application opens goes:
 * while each page loads, and during every stretch a page itself marks with
 * `console.profile(name)` and `console.profileEnd(name)`.
 *
 * @param {number} port  debugging port the application was started with
 * @param {(title: string, profile: object) => void} onProfile  receives each profile, as the
 *   developer tools of Chromium read it (a `.cpuprofile` file holds one)
 * @param {object} [options]
 * @param {number} [options.load]  milliseconds of each page that are recorded from its start
 * @returns {Promise<{stop(): Promise<void>}>}
 */
export async function profileFrames(port, onProfile, { load = 1200, timeout = 30_000 } = {}) {
  const { connection, close } = await throughPort(await browserAddress(port, timeout));
  // New pages wait until told to go on, so that recording starts before their first script.
  const attach = { autoAttach: true, waitForDebuggerOnStart: true, flatten: true };
  const timers = new Set();

  const begin = async (sessionId, type) => {
    try {
      if (type === 'iframe') {
        await connection.send('Profiler.enable', {}, sessionId, 2000);
        await connection.send('Profiler.setSamplingInterval', { interval: 100 }, sessionId, 2000);
        await connection.send('Profiler.start', {}, sessionId, 2000);
        const timer = setTimeout(() => {
          timers.delete(timer);
          // A page that is gone by now does not answer: its loading is not told.
          connection.send('Profiler.stop', {}, sessionId).then(
            ({ profile }) => onProfile('load', profile),
            () => undefined,
          );
        }, load);
        timers.add(timer);
      }
    } catch {
      // A page that went away before it was recorded.
    } finally {
      // Whatever happened above, the page must not be left waiting.
      connection.send('Runtime.runIfWaitingForDebugger', {}, sessionId).catch(() => undefined);
    }
    connection.send('Target.setAutoAttach', attach, sessionId).catch(() => undefined);
  };

  connection.onEvent = (message) => {
    if (message.method === 'Target.attachedToTarget') void begin(message.params.sessionId, message.params.targetInfo.type);
    else if (message.method === 'Profiler.consoleProfileFinished') onProfile(message.params.title || 'profile', message.params.profile);
  };
  await connection.send('Target.setAutoAttach', attach);

  return {
    async stop() {
      for (const timer of timers) clearTimeout(timer);
      close();
    },
  };
}

/** What a promise gives, or null when it gives nothing in time. */
function within(promise, ms) {
  let timer;
  const late = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

/** How long a window is given to be where it was asked to be, before it is asked again. */
const SETTLE_MS = 500;
/** How many times a window is asked to move. */
const ASKS = 6;

/**
 * Where the window of a page is, as the page tells it: `[x, y, width, height, known]`. The last
 * one tells whether the page knows by now which display the window is on: the corner of the
 * window is on the display the page takes for its own.
 */
const WHERE = `JSON.stringify([screenX, screenY, outerWidth, outerHeight,
  screenX >= screen.availLeft && screenX < screen.availLeft + screen.availWidth &&
  screenY >= screen.availTop && screenY < screen.availTop + screen.availHeight])`;

/**
 * Puts the first window of an application at a place on screen, as soon as that window exists.
 * The application is talked to through the pipes it was started with (see `throughPipes`) or,
 * where it was started with a debugging port, through that port: an application that is given
 * both opens the pipes only.
 *
 * A page can move the window it is in, but not onto another display unless it was allowed to
 * manage windows: that is allowed here for the time this takes, and taken back.
 *
 * @param {{child: import('node:child_process').ChildProcess} | {port: number}} through  the
 *   application, started with the pipes, or the debugging port it was started with
 * @param {{x: number, y: number, width: number, height: number}} place  counted from the top
 *   left corner of the main display
 * @param {object} [options]
 * @param {number} [options.timeout]  milliseconds the application is given to show a window
 * @returns {Promise<{x: number, y: number, width: number, height: number} | null>} where the
 *   window is in the end, or null when that could not be told: the application did not answer,
 *   or showed no window in time
 */
export async function placeFirstWindow(through, place, { timeout = 30_000 } = {}) {
  // These go into what the page is asked to run: numbers, whatever was given.
  const wanted = [place.x, place.y, place.width, place.height].map((value) => Math.round(value));
  const deadline = Date.now() + timeout;
  let connection;
  let close = () => undefined;
  let answered = false;
  let sessionId;
  try {
    if ('port' in through) ({ connection, close } = await throughPort(await browserAddress(through.port, timeout)));
    else connection = throughPipes(through.child);
    const page = new Promise((resolve) => {
      connection.onEvent = ({ method, params }) => {
        if (method === 'Target.targetCreated' && params.targetInfo.type === 'page') resolve(params.targetInfo.targetId);
      };
    });
    // Through the pipes, what is asked before the application is ready to answer waits in them.
    await connection.send('Browser.grantPermissions', { permissions: ['windowManagement'] }, undefined, timeout);
    answered = true;
    await connection.send('Target.setDiscoverTargets', { discover: true });
    const targetId = await within(page, Math.max(deadline - Date.now(), 0));
    if (!targetId) return null;
    ({ sessionId } = await connection.send('Target.attachToTarget', { targetId, flatten: true }));
    const evaluate = (expression) => connection.send('Runtime.evaluate', { expression, returnByValue: true }, sessionId, 1000);
    const [x, y, width, height] = wanted;
    /** Asks the window for something, and looks at it until it is so, for a while. */
    const ask = async (what, isSo) => {
      await evaluate(what);
      const until = Date.now() + SETTLE_MS;
      let seen;
      do {
        await pause(25);
        seen = JSON.parse((await evaluate(WHERE)).result.value);
      } while (!isSo(seen) && Date.now() < until);
      return seen;
    };
    const moved = (seen) => seen[0] === x && seen[1] === y && seen[4];
    const sized = (seen) => seen[2] === width && seen[3] === height;
    let found = null;
    // Asked again while the window is not there: the page a window starts with gives way to the
    // one it loads, and what was asked of the first one may be lost.
    for (let asks = 0; asks < ASKS && Date.now() < deadline && !(found && moved(found) && sized(found)); ) {
      try {
        // One thing at a time. A page fits a new size into the display it last knew its window
        // on: asked for together with the place, the size takes the window back to that display.
        found = await ask(`window.moveTo(${x}, ${y})`, moved);
        asks++;
        if (moved(found)) found = await ask(`window.resizeTo(${width}, ${height})`, sized);
      } catch {
        // The page is not there yet, or is being replaced: it is asked again.
        await pause(50);
      }
    }
    if (!found) return null;
    return { x: found[0], y: found[1], width: found[2], height: found[3] };
  } catch {
    return null;
  } finally {
    if (connection) connection.onEvent = () => undefined;
    if (answered) {
      // Left as it would be without this: nothing attached to the page, nothing allowed.
      if (sessionId) await connection.send('Target.detachFromTarget', { sessionId }).catch(() => undefined);
      await connection.send('Target.setDiscoverTargets', { discover: false }).catch(() => undefined);
      await connection.send('Browser.resetPermissions').catch(() => undefined);
    }
    close();
  }
}
