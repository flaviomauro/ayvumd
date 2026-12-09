// What was drawn last is kept for the next time it is asked for, up to a limit.

/** Puts `value` in `map` as its newest entry; once the map holds more than `limit`, its oldest entry goes. */
export function remember<K, V>(map: Map<K, V>, key: K, value: V, limit: number): void {
  map.delete(key);
  map.set(key, value);
  if (map.size > limit) {
    const oldest = map.keys().next();
    if (!oldest.done) map.delete(oldest.value);
  }
}
