// Installs the development dependencies.
//
//   node scripts/deps.mjs                 npm ci (or npm install when there is no lock file yet)
//   node scripts/deps.mjs --resolve ...   npm install with the remaining arguments (rebuilds the lock file)
//
// When `node_modules` is a symbolic link (project kept in a cloud-synced folder, dependencies kept
// elsewhere), npm runs in the folder the link points into: package.json, package-lock.json and .npmrc
// are copied there and the lock file is copied back. npm itself never runs in the project folder then,
// because `npm ci` would replace the link with a real directory.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const resolve = args[0] === '--resolve';
const npmArgs = resolve ? args.slice(1) : args;

function installDir() {
  const link = path.join(root, 'node_modules');
  let stat;
  try {
    stat = fs.lstatSync(link);
  } catch {
    return root;
  }
  if (!stat.isSymbolicLink()) return root;
  const target = path.resolve(root, fs.readlinkSync(link));
  fs.mkdirSync(target, { recursive: true });
  return path.dirname(target);
}

const dir = installDir();
const manifestFiles = ['package.json', 'package-lock.json', '.npmrc'];
if (dir !== root) {
  for (const name of manifestFiles) {
    const source = path.join(root, name);
    if (fs.existsSync(source)) fs.copyFileSync(source, path.join(dir, name));
    else fs.rmSync(path.join(dir, name), { force: true });
  }
}

const hasLock = fs.existsSync(path.join(dir, 'package-lock.json'));
const command = !resolve && hasLock ? 'ci' : 'install';
console.log(`npm ${command} in ${dir}`);
const result = spawnSync('npm', [command, ...npmArgs], {
  cwd: dir,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (result.status !== 0) process.exit(result.status ?? 1);

if (dir !== root) {
  const lock = path.join(dir, 'package-lock.json');
  if (fs.existsSync(lock)) fs.copyFileSync(lock, path.join(root, 'package-lock.json'));
}
