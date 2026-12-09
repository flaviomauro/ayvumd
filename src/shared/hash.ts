/**
 * FNV-1a (32 bits) over UTF-16 code units. Used only to detect that the copy of the document held
 * by the webview drifted from the real document; it is not a security primitive.
 */
export function hashChunks(chunks: Iterable<string>): number {
  let hash = 0x811c9dc5;
  for (const chunk of chunks) {
    for (let index = 0; index < chunk.length; index++) {
      hash ^= chunk.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }
  }
  return hash >>> 0;
}

export function hashText(text: string): number {
  return hashChunks([text]);
}
