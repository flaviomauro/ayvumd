// Turns what V8 recorded about bundles into coverage of the TypeScript sources.
//
// V8 reports, for a script, ranges of characters with the number of times each ran. The source
// map of the bundle says which source line every piece of generated code came from. Put together:
//  - a line is counted when it produced code (comments, blank lines and types never are);
//  - it is covered when some of that code ran;
//  - a function is covered when it was called, a branch when its block was entered.
//
// A script may be reported several times: by several processes, or by one process that hands
// over what ran since the last report. Each report is read on its own and the results are added
// up, because the ranges of two reports cannot be added to each other: a block that ran as often
// as the function around it is not listed separately.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Decodes the "mappings" of a source map into [generatedLine, generatedColumn, source, sourceLine, sourceColumn]. */
export function decodeMappings(mappings) {
  const segments = [];
  let generatedLine = 0;
  let generatedColumn = 0;
  let source = 0;
  let sourceLine = 0;
  let sourceColumn = 0;
  let field = 0;
  let value = 0;
  let shift = 0;
  let fields = [0, 0, 0, 0, 0];
  const endSegment = () => {
    if (field === 0) return;
    generatedColumn += fields[0];
    if (field >= 4) {
      source += fields[1];
      sourceLine += fields[2];
      sourceColumn += fields[3];
      segments.push([generatedLine, generatedColumn, source, sourceLine, sourceColumn]);
    }
    field = 0;
    fields = [0, 0, 0, 0, 0];
  };
  for (let index = 0; index < mappings.length; index++) {
    const char = mappings[index];
    if (char === ';') {
      endSegment();
      generatedLine++;
      generatedColumn = 0;
    } else if (char === ',') {
      endSegment();
    } else {
      const digit = BASE64.indexOf(char);
      value += (digit & 31) << shift;
      if (digit & 32) {
        shift += 5;
      } else {
        fields[field++] = value & 1 ? -(value >>> 1) : value >>> 1;
        value = 0;
        shift = 0;
      }
    }
  }
  endSegment();
  return segments;
}

/** The lines of each source that produced code, from a source map alone. */
export function executableLines(map) {
  const lines = map.sources.map(() => new Set());
  for (const [, , source, line] of decodeMappings(map.mappings)) lines[source]?.add(line + 1);
  return lines;
}

/** Index of the first item whose `offset` is not below `offset`. */
function lowerBound(items, offset) {
  let low = 0;
  let high = items.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (items[middle].offset < offset) low = middle + 1;
    else high = middle;
  }
  return low;
}

class Script {
  constructor(code, map, mapFile, wanted) {
    this.length = code.length;
    const lineStarts = [0];
    for (let index = code.indexOf('\n'); index >= 0; index = code.indexOf('\n', index + 1)) lineStarts.push(index + 1);

    // Paths are resolved as paths, not as URLs: see scripts/lib/sourcemaps.mjs for the reason.
    const base = path.dirname(mapFile);
    this.files = map.sources.map((source) => {
      const name = (map.sourceRoot ?? '') + source;
      if (name.startsWith('file:')) return path.normalize(fileURLToPath(name));
      return /^[a-z][a-z0-9+.-]+:/i.test(name) ? null : path.resolve(base, name);
    });
    this.wanted = this.files.map((file) => file !== null && wanted(file));
    /** False for a bundle of other people's code only: nothing in it is reported. */
    this.relevant = this.wanted.some(Boolean);
    // Every piece of generated code, in the order of the bundle, at the position V8 counts by.
    this.segments = decodeMappings(map.mappings)
      .map(([line, column, source, sourceLine, sourceColumn]) => ({
        offset: (lineStarts[line] ?? code.length) + column,
        source,
        line: sourceLine + 1,
        column: sourceColumn,
      }))
      .sort((a, b) => a.offset - b.offset);
    /** Source file -> line -> whether it ran. */
    this.lines = new Map();
    for (const segment of this.segments) {
      if (!this.wanted[segment.source]) continue;
      const file = this.files[segment.source];
      if (!this.lines.has(file)) this.lines.set(file, new Map());
      this.lines.get(file).set(segment.line, false);
    }
    /**
     * The functions, and the blocks inside them, by their range in the bundle. `id` is where they
     * start in the source, which is the same in every bundle that contains that source.
     */
    this.functions = new Map();
    this.branches = new Map();
  }

  /** Where a range of the bundle starts in a wanted source: the first piece of code inside it. */
  startOf(from, to) {
    const first = this.segments[lowerBound(this.segments, from)];
    if (!first || first.offset >= to || !this.wanted[first.source]) return null;
    const file = this.files[first.source];
    return { file, id: `${file}:${first.line}:${first.column}` };
  }

  /** Reads one report of V8 about this script. */
  add(functions) {
    // Every range, outer ones first; the innermost range around a position tells how often it ran.
    const ranges = functions
      .flatMap((fn) => fn.ranges)
      .sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
    if (ranges.every((range) => range.count === 0)) return;

    // Make every function and block of this report known before anything is counted.
    for (const fn of functions) {
      const [whole, ...blocks] = fn.ranges;
      if (!whole || (whole.startOffset === 0 && whole.endOffset >= this.length)) continue; // the module itself
      const start = this.startOf(whole.startOffset, whole.endOffset);
      if (!start) continue;
      const key = `${whole.startOffset}-${whole.endOffset}`;
      if (!this.functions.has(key)) this.functions.set(key, { ...start, ran: false });
      if (whole.count > 0) this.functions.get(key).ran = true;
      if (!fn.isBlockCoverage) continue;
      for (const block of blocks) {
        const blockKey = `${block.startOffset}-${block.endOffset}`;
        if (this.branches.has(blockKey)) continue;
        const blockStart = this.startOf(block.startOffset, block.endOffset);
        if (blockStart) this.branches.set(blockKey, { ...blockStart, offset: block.startOffset, ran: false });
      }
    }

    // One pass over the positions of interest: the pieces of code, and the start of every block.
    const points = [...this.branches.values()].filter((branch) => !branch.ran).sort((a, b) => a.offset - b.offset);
    const open = [];
    let next = 0;
    const ranAt = (offset) => {
      while (next < ranges.length && ranges[next].startOffset <= offset) open.push(ranges[next++]);
      // Ranges that ended are dropped as they come to the top; the top is then the innermost one.
      while (open.length > 0 && open[open.length - 1].endOffset <= offset) open.pop();
      return open.length > 0 && open[open.length - 1].count > 0;
    };
    let point = 0;
    for (const segment of this.segments) {
      for (; point < points.length && points[point].offset <= segment.offset; point++) {
        if (ranAt(points[point].offset)) points[point].ran = true;
      }
      const ran = ranAt(segment.offset);
      if (ran && this.wanted[segment.source]) this.lines.get(this.files[segment.source]).set(segment.line, true);
    }
    for (; point < points.length; point++) if (ranAt(points[point].offset)) points[point].ran = true;
  }
}

/** Collects the reports about any number of scripts and adds them up by source file. */
export class Coverage {
  /** @param {(file: string) => boolean} wanted  which sources to report (absolute paths) */
  constructor(wanted) {
    this.wanted = wanted;
    this.scripts = new Map();
  }

  /**
   * @param {string} name        any name that identifies the script
   * @param {() => {code: string, map: object, mapFile: string} | null} load   read once, when first needed
   * @param {object[]} functions what V8 reported for the script
   */
  add(name, load, functions) {
    if (!this.scripts.has(name)) {
      const loaded = load();
      this.scripts.set(name, loaded ? new Script(loaded.code, loaded.map, loaded.mapFile, this.wanted) : null);
    }
    const script = this.scripts.get(name);
    if (script?.relevant) script.add(functions);
  }

  /** One row per source file: lines, functions and branches as [covered, total], and the lines not run. */
  rows() {
    // A source that is part of several bundles is counted once: what ran in any of them, ran.
    const files = new Map();
    const row = (file) => {
      if (!files.has(file)) files.set(file, { lines: new Map(), functions: new Map(), branches: new Map() });
      return files.get(file);
    };
    for (const script of this.scripts.values()) {
      if (!script) continue;
      for (const [file, lines] of script.lines) {
        const target = row(file).lines;
        for (const [line, ran] of lines) target.set(line, (target.get(line) ?? false) || ran);
      }
      for (const kind of ['functions', 'branches']) {
        for (const item of script[kind].values()) {
          const target = row(item.file)[kind];
          target.set(item.id, (target.get(item.id) ?? false) || item.ran);
        }
      }
    }
    const count = (items) => [[...items.values()].filter(Boolean).length, items.size];
    return [...files].map(([file, { lines, functions, branches }]) => ({
      file,
      lines: count(lines),
      functions: count(functions),
      branches: count(branches),
      uncovered: [...lines].filter(([, ran]) => !ran).map(([line]) => line),
    }));
  }
}

/** Consecutive numbers written as ranges: [3, 4, 5, 9] is "3-5 9". */
export function ranges(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const parts = [];
  for (let index = 0; index < sorted.length; index++) {
    const start = sorted[index];
    while (index + 1 < sorted.length && sorted[index + 1] === sorted[index] + 1) index++;
    parts.push(start === sorted[index] ? String(start) : `${start}-${sorted[index]}`);
  }
  return parts.join(' ');
}

const percent = (covered, total) => (total === 0 ? '   —  ' : `${((covered / total) * 100).toFixed(1).padStart(5)}%`);

/**
 * Prints the report and returns the totals. `rows` is a list of
 * { file, lines: [covered, total], functions: [covered, total], branches: [covered, total], uncovered?: number[] }.
 */
export function printReport(title, rows, root) {
  const name = (file) => path.relative(root, file).split(path.sep).join('/');
  const width = Math.max(10, ...rows.map((row) => name(row.file).length));
  const line = (label, row) =>
    `${label.padEnd(width)}  ${percent(...row.lines)} ${String(row.lines[0]).padStart(5)}/${String(row.lines[1]).padEnd(5)} ` +
    `${percent(...row.functions)}  ${percent(...row.branches)}  ${row.uncovered ? ranges(row.uncovered).slice(0, 70) : ''}`;
  const total = { lines: [0, 0], functions: [0, 0], branches: [0, 0] };
  console.log(`\n${title}`);
  console.log(`${'file'.padEnd(width)}  lines         covered      functions  branches  lines not run`);
  for (const row of [...rows].sort((a, b) => name(a.file).localeCompare(name(b.file)))) {
    console.log(line(name(row.file), row));
    for (const key of ['lines', 'functions', 'branches']) {
      total[key][0] += row[key][0];
      total[key][1] += row[key][1];
    }
  }
  console.log(line('total', total));
  return total;
}
