// Makes the source maps of a build name the sources by where they are on this machine.
//
// A bundler writes those paths relative to the folder of the output. That breaks when the output
// folder is a symbolic link to another place (the tools that read the map start from where the
// file really is), and some versions of Node do not resolve ".." after a folder whose name
// starts with a dot. Absolute addresses have neither problem. They are for development only:
// the package is built without source maps.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const HAS_SCHEME = /^[a-z][a-z0-9+.-]+:/i;

/** @param {string} file  a source map, at the path the build was told to write it to (not resolved) */
export function anchorSourceMap(file) {
  const map = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (map.sourceRoot || !Array.isArray(map.sources) || map.sources.every((source) => HAS_SCHEME.test(source))) return;
  const folder = path.dirname(file);
  map.sources = map.sources.map((source) => (HAS_SCHEME.test(source) ? source : pathToFileURL(path.resolve(folder, source)).href));
  fs.writeFileSync(file, JSON.stringify(map));
}

/** Anchors every source map directly inside `directory`. */
export function anchorSourceMaps(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory() && entry.name.endsWith('.map')) anchorSourceMap(path.join(directory, entry.name));
  }
}

/**
 * An esbuild plugin that anchors the source maps a build wrote, after every build (the watch mode
 * included). The build must be asked for its metafile, which lists what it wrote.
 */
export function anchoredSourceMaps(root) {
  return {
    name: 'anchored-source-maps',
    setup(build) {
      build.onEnd((result) => {
        if (result.errors.length > 0 || !result.metafile) return;
        for (const output of Object.keys(result.metafile.outputs)) {
          if (output.endsWith('.map')) anchorSourceMap(path.resolve(root, output));
        }
      });
    },
  };
}
