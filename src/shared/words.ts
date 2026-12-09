// The words of a document, counted for the status bar.
//
// What is counted is what is read as text. The front matter, code between fences (diagrams
// included), formulas on lines of their own, HTML tags and comments, pictures, the addresses of
// links and the marks of Markdown are not. The text is read line by line and not parsed: the
// count is asked for after every change, of documents of any size, and it only has to be close.

/** The speed the time to read a document is worked out with, in words a minute. */
export const WORDS_PER_MINUTE = 200;

/** A stretch of the text, from one offset to another: what is selected. */
export type TextRange = readonly [from: number, to: number];

export interface WordCount {
  /** The words of the whole text. */
  words: number;
  /** The words that are selected, wholly or in part. */
  selected: number;
}

/** What a line starts with that is not text: the marks of quotes, the marker of a list item and the box of a task. */
const LEAD = /^[ \t]*(?:>[ \t]*)*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\](?=[ \t]|$))?)?/;
/** Where code starts: three or more backticks or tildes, after the lead of the line. */
const FENCE = /^[ \t]*(?:>[ \t]*)*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?(`{3,}|~{3,})/;
/** A formula on lines of its own: a line that is only its marks opens it or closes it; one that has both holds it all. */
const FORMULA_MARK = /^[ \t]*(?:>[ \t]*)*\$\$[ \t]*$/;
const FORMULA_LINE = /^[ \t]*(?:>[ \t]*)*\$\$.*\$\$[ \t]*$/;
/**
 * The address a label stands for ("[label]: address"), with nothing after it but the title of
 * the link. The note of a footnote is text, and is read; so is a line that only starts like one.
 */
const DEFINITION = /^[ \t]*(?:>[ \t]*)*\[(?!\^)[^\]]+\]:[ \t]*(?:<[^<>]*>|[^ \t<][^ \t]*)[ \t]*(?:$|"[^"]*"[ \t]*$|'[^']*'[ \t]*$|\([^()]*\)[ \t]*$)/;
const IMAGE = /!\[(?:[^\]\\]|\\.)*\]\((?:[^()\\]|\\.|\([^()]*\))*\)/g;
/** What follows the text of a link: its address between parentheses, or the label of its address. */
const DESTINATION = /\]\((?:[^()\\]|\\.|\([^()]*\))*\)|\]\[[^\]]*\]/g;
const TAG = /<!--.*?-->|<\/?[A-Za-z][^<>]*>/g;
/** The label of a footnote, where it is referred to and in front of its note, and the mark of an alert. */
const LABEL = /\[\^[^\]\s]+\]:?|\[![A-Za-z]+\]/g;
const ENTITY = /&(?:#\d{1,7}|#[xX][0-9a-fA-F]{1,6}|[A-Za-z][A-Za-z0-9]{1,31});/g;
const ADDRESS = /\bhttps?:\/\/[^\s<>)\]]+/g;
/** A word: letters and digits, with what joins them inside it ("don't", "well-known", "3.14", "file_name"). */
const WORD = /[\p{L}\p{M}\p{N}]+(?:['’._-][\p{L}\p{M}\p{N}]+)*/gu;
/** Scripts written without spaces between the words: each of their characters is counted as a word. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;

/** The same number of spaces: what is taken out of a line leaves every other character where it was. */
const blank = (match: string): string => ' '.repeat(match.length);

/** The line with everything that is not read as text blanked out, each character still at its place. */
function proseOf(line: string): string {
  let text = line.replace(LEAD, blank);
  if (text.includes('<')) text = text.replace(TAG, blank);
  if (text.includes('[')) {
    text = text
      .replace(IMAGE, blank)
      .replace(DESTINATION, (match) => `]${' '.repeat(match.length - 1)}`)
      .replace(LABEL, blank);
  }
  if (text.includes('&')) text = text.replace(ENTITY, blank);
  // An address written by itself is one word.
  if (text.includes('://')) text = text.replace(ADDRESS, (match) => `x${' '.repeat(match.length - 1)}`);
  return text;
}

/**
 * Counts the words of a text given by its lines, and how many of them are selected. The offsets
 * of `selection` count one character for each line break, as the editor counts them.
 */
export function countWords(lines: Iterable<string>, selection: readonly TextRange[] = []): WordCount {
  const ranges = selection.filter(([from, to]) => to > from).sort((a, b) => a[0] - b[0]);
  let words = 0;
  let selected = 0;
  let next = 0;
  const count = (from: number, to: number): void => {
    words += 1;
    // Words come in the order of the text, and so do the ranges.
    while (next < ranges.length && ranges[next]![1] <= from) next += 1;
    if (next < ranges.length && ranges[next]![0] < to) selected += 1;
  };

  let offset = 0;
  let number = 0;
  /** In a front matter: the lines from a first line "---" to the next such line, or to the end. */
  let frontMatter = false;
  /** In code: the mark the fence was opened with, to know the one that closes it. */
  let fence: { mark: string; length: number } | null = null;
  let formula = false;
  let comment = false;
  for (const line of lines) {
    const start = offset;
    offset += line.length + 1;
    number += 1;
    if (number === 1 && line === '---') {
      frontMatter = true;
      continue;
    }
    if (frontMatter) {
      if (line === '---') frontMatter = false;
      continue;
    }
    if (fence) {
      const closing = FENCE.exec(line)?.[1];
      if (closing && closing[0] === fence.mark && closing.length >= fence.length && line.trimEnd().endsWith(closing)) fence = null;
      continue;
    }
    if (formula) {
      if (FORMULA_MARK.test(line)) formula = false;
      continue;
    }
    let text = line;
    if (comment) {
      const end = text.indexOf('-->');
      if (end < 0) continue;
      comment = false;
      text = ' '.repeat(end + 3) + text.slice(end + 3);
    }
    if (text.trim() === '') continue;
    const opened = FENCE.exec(text);
    const opening = opened?.[1];
    // A line that goes on with a backtick after a fence of backticks is text with code in it.
    if (opened && opening && !(opening[0] === '`' && text.includes('`', opened[0].length))) {
      fence = { mark: opening[0]!, length: opening.length };
      continue;
    }
    if (FORMULA_MARK.test(text)) {
      formula = true;
      continue;
    }
    if (FORMULA_LINE.test(text) || DEFINITION.test(text)) continue;
    text = proseOf(text);
    const open = text.indexOf('<!--');
    if (open >= 0) {
      // A comment that goes on in the lines below.
      comment = true;
      text = text.slice(0, open);
    }
    UNSPACED.lastIndex = 0;
    if (!UNSPACED.test(text)) {
      WORD.lastIndex = 0;
      for (let match = WORD.exec(text); match; match = WORD.exec(text)) count(start + match.index, start + match.index + match[0].length);
      continue;
    }
    // A line with such characters: each of them, and the words written around them, in the order of the line.
    const found: [number, number][] = [];
    text = text.replace(UNSPACED, (character, index: number) => {
      found.push([index, index + character.length]);
      return blank(character);
    });
    for (const match of text.matchAll(WORD)) found.push([match.index, match.index + match[0].length]);
    found.sort((a, b) => a[0] - b[0]);
    for (const [from, to] of found) count(start + from, start + to);
  }
  return { words, selected };
}

/** The minutes it takes to read so many words; a text of any length takes one at least, and no text takes none. */
export function readingMinutes(words: number): number {
  return words <= 0 ? 0 : Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
