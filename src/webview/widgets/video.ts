// The player shown for a video element of the document. It replaces the line of HTML while the
// cursor is elsewhere and sits below it while that line is being edited.
import { EditorView, WidgetType } from '@codemirror/view';
import { environment, resolveVideo, text } from '../environment';
import { leadLength, sameNest, type Nest } from '../nest';
import { parseVideo } from '../video';
import { setIn } from './nest';

const DEFAULT_HEIGHT = 240;
const MAX_HEIGHTS = 200;

/** Height each video was last drawn with, so that the lines below do not jump when it comes back. */
const heights = new Map<string, number>();

export class VideoWidget extends WidgetType {
  constructor(
    /** The HTML of the block, as written. */
    readonly source: string,
    /** True for the player shown below the code being edited. */
    readonly live: boolean,
    /** True when the block may not be opened for editing (reading mode, read-only document). */
    readonly locked: boolean,
    /** Where the block stands, when it is inside lists and quotes. */
    readonly nest?: Nest,
  ) {
    super();
  }

  override eq(other: VideoWidget): boolean {
    return other.source === this.source && other.live === this.live && other.locked === this.locked && sameNest(other.nest, this.nest);
  }

  override get estimatedHeight(): number {
    return heights.get(this.source) ?? DEFAULT_HEIGHT;
  }

  toDOM(view: EditorView): HTMLElement {
    const wrap = document.createElement('div');
    wrap.className = `mv-video-block${this.live ? ' mv-video-live' : ''}`;
    const { source } = this;
    const remember = (): void => {
      view.requestMeasure();
      requestAnimationFrame(() => {
        if (!wrap.isConnected) return;
        const height = wrap.getBoundingClientRect().height;
        if (height <= 0) return;
        heights.delete(source);
        heights.set(source, height);
        if (heights.size > MAX_HEIGHTS) {
          const oldest = heights.keys().next();
          if (!oldest.done) heights.delete(oldest.value);
        }
      });
    };
    const note = (key: string, detail: string): void => {
      const message = document.createElement('div');
      message.className = 'mv-video-message';
      message.textContent = `${text(view, key)}: ${detail}`;
      wrap.dataset.state = 'error';
      wrap.replaceChildren(message);
      remember();
    };

    const env = view.state.facet(environment);
    const video = parseVideo(source);
    const target = video ? resolveVideo(video.source, env) : null;
    if (!video || !target || target.kind !== 'ok') {
      note(target?.kind === 'remote' ? 'video.remoteBlocked' : 'video.failed', video?.source ?? source);
    } else {
      const player = document.createElement('video');
      player.className = 'mv-video';
      player.controls = true;
      // Only what is needed to show the first frame and the length is read before "play".
      player.preload = 'metadata';
      player.setAttribute('aria-label', video.title || text(view, 'video.label'));
      if (video.title) player.title = video.title;
      player.addEventListener('loadedmetadata', () => {
        wrap.dataset.state = 'ready';
        remember();
      });
      player.addEventListener('error', () => {
        // The reason (file missing, format not supported) goes to the log; the document shows that it failed.
        const reason = player.error ? `${player.error.code} ${player.error.message}`.trim() : 'unknown';
        env.report(`The video ${video.source} could not be played (${reason}).`);
        note('video.failed', video.source);
      });
      wrap.dataset.state = 'pending';
      player.src = target.url;
      wrap.append(player);
    }

    if (!this.live && !this.locked) {
      wrap.title = text(view, 'video.edit');
      wrap.addEventListener('mousedown', (event) => {
        // The player keeps its own clicks; the frame around it opens the code, as with a diagram.
        if (event.target instanceof HTMLVideoElement) return;
        event.preventDefault();
        if (view.state.readOnly) return;
        // The start of the element, past what a nested block has before it.
        const line = view.state.doc.lineAt(view.posAtDOM(wrap));
        view.dispatch({ selection: { anchor: line.from + leadLength(line.text) } });
        view.focus();
      });
    }
    return setIn(wrap, this.nest);
  }

  override ignoreEvent(): boolean {
    return true;
  }
}
