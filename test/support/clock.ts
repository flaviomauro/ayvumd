// How long a piece of work took, for the tests that guard against a text written to take forever.

/**
 * Starts counting the processor time this process uses; the function returned tells how much it
 * was, in milliseconds.
 *
 * The time on the clock also counts the wait for a processor, which on a busy machine is most of
 * it: a test that measured it would fail for what else the machine was doing, and not for the
 * work it is there to watch.
 */
export function stopwatch(): () => number {
  const started = process.cpuUsage();
  return () => {
    const { user, system } = process.cpuUsage(started);
    return Math.round((user + system) / 1000);
  };
}
