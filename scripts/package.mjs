// Writes the installable package: <name>-<version>.vsix in the project folder.
//
//   npm run package        (builds for production first)
//
// A .vsix is a ZIP archive with a manifest; VS Code installs it with "Install from VSIX…" or
// `code --install-extension <file>`. The archive is written here, with Node alone, to the same
// layout the official packaging tool produces. Only the files listed below go in: the bundles,
// the manifest and its translations, the icon and the documents. Sources, tests, scripts and
// dependencies stay out.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zip } from './lib/zip.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const texts = JSON.parse(fs.readFileSync(path.join(root, 'package.nls.json'), 'utf8'));

const INCLUDED_FILES = ['package.json', 'package.nls.json', 'README.md', 'CHANGELOG.md', 'LICENSE', 'LICENSE.md', 'LICENSE.txt'];
const INCLUDED_FOLDERS = ['dist', 'l10n', 'media'];
const EXCLUDED = /\.map$/;

function walk(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(directory, entry.name);
    // `dist` may be a symbolic link to a folder elsewhere; follow it.
    const stat = fs.statSync(full);
    if (stat.isDirectory()) files.push(...walk(full));
    else if (stat.isFile()) files.push(full);
  }
  return files;
}

function collect() {
  const files = [];
  for (const name of fs.readdirSync(root).sort()) {
    const full = path.join(root, name);
    if (INCLUDED_FILES.includes(name) || /^package\.nls\..+\.json$/.test(name)) files.push(full);
    else if (INCLUDED_FOLDERS.includes(name)) files.push(...walk(full));
  }
  return files
    .filter((file) => !EXCLUDED.test(file))
    .map((file) => ({ name: path.relative(root, file).split(path.sep).join('/'), data: fs.readFileSync(file) }));
}

const escapeXml = (value) =>
  String(value).replace(/[<>&"']/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]);

/** A value of the manifest that may be a "%key%" placeholder of package.nls.json. */
const localized = (value) => {
  const key = /^%(.+)%$/.exec(value ?? '')?.[1];
  return key ? (texts[key] ?? value) : (value ?? '');
};

function vsixManifest(files) {
  const has = (name) => files.some((file) => file.name === name);
  const asset = (type, name) => (has(name) ? `    <Asset Type="${type}" Path="extension/${escapeXml(name)}" Addressable="true" />\n` : '');
  const licence = ['LICENSE', 'LICENSE.md', 'LICENSE.txt'].find(has);
  return `<?xml version="1.0" encoding="utf-8"?>
<PackageManifest Version="2.0.0" xmlns="http://schemas.microsoft.com/developer/vsx-schema/2011" xmlns:d="http://schemas.microsoft.com/developer/vsx-schema-design/2011">
  <Metadata>
    <Identity Language="en-US" Id="${escapeXml(manifest.name)}" Version="${escapeXml(manifest.version)}" Publisher="${escapeXml(manifest.publisher)}" />
    <DisplayName>${escapeXml(localized(manifest.displayName))}</DisplayName>
    <Description xml:space="preserve">${escapeXml(localized(manifest.description))}</Description>
    <Tags>${escapeXml((manifest.keywords ?? []).join(','))}</Tags>
    <Categories>${escapeXml((manifest.categories ?? []).join(','))}</Categories>
    <GalleryFlags>Public</GalleryFlags>
    <Properties>
      <Property Id="Microsoft.VisualStudio.Code.Engine" Value="${escapeXml(manifest.engines.vscode)}" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionDependencies" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionPack" Value="" />
      <Property Id="Microsoft.VisualStudio.Code.ExtensionKind" Value="workspace" />
      <Property Id="Microsoft.VisualStudio.Code.LocalizedLanguages" Value="" />
      <Property Id="Microsoft.VisualStudio.Services.GitHubFlavoredMarkdown" Value="true" />
      <Property Id="Microsoft.VisualStudio.Services.Content.Pricing" Value="Free" />
    </Properties>
${manifest.icon && has(manifest.icon) ? `    <Icon>extension/${escapeXml(manifest.icon)}</Icon>\n` : ''}  </Metadata>
  <Installation>
    <InstallationTarget Id="Microsoft.VisualStudio.Code" />
  </Installation>
  <Dependencies />
  <Assets>
    <Asset Type="Microsoft.VisualStudio.Code.Manifest" Path="extension/package.json" Addressable="true" />
${asset('Microsoft.VisualStudio.Services.Content.Details', 'README.md')}${asset('Microsoft.VisualStudio.Services.Content.Changelog', 'CHANGELOG.md')}${licence ? asset('Microsoft.VisualStudio.Services.Content.License', licence) : ''}${manifest.icon ? asset('Microsoft.VisualStudio.Services.Icons.Default', manifest.icon) : ''}  </Assets>
</PackageManifest>
`;
}

const CONTENT_TYPES = {
  '.json': 'application/json',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.md': 'text/markdown',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.vsixmanifest': 'text/xml',
};

function contentTypes(files) {
  const extensions = new Set(['.vsixmanifest', ...files.map((file) => path.extname(file.name).toLowerCase()).filter(Boolean)]);
  const defaults = [...extensions]
    .sort()
    .map((extension) => `<Default Extension="${extension}" ContentType="${CONTENT_TYPES[extension] ?? 'application/octet-stream'}" />`)
    .join('');
  const overrides = files
    .filter((file) => path.extname(file.name) === '')
    .map((file) => `<Override PartName="/extension/${escapeXml(file.name)}" ContentType="text/plain" />`)
    .join('');
  return `<?xml version="1.0" encoding="utf-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">${defaults}${overrides}</Types>\n`;
}

const files = collect();
for (const required of ['package.json', 'dist/extension.js', 'dist/webview.js', 'dist/languages.js', 'dist/mermaid.js', 'dist/plantuml/plantuml.js', 'dist/webview.css']) {
  if (!files.some((file) => file.name === required)) {
    console.error(`Missing ${required}. Run the production build first (npm run package does it).`);
    process.exit(1);
  }
}
if (manifest.main !== './dist/extension.js') {
  console.error('package.json "main" must point at ./dist/extension.js.');
  process.exit(1);
}

const archive = zip([
  { name: 'extension.vsixmanifest', data: Buffer.from(vsixManifest(files), 'utf8') },
  { name: '[Content_Types].xml', data: Buffer.from(contentTypes(files), 'utf8') },
  ...files.map((file) => ({ name: `extension/${file.name}`, data: file.data })),
]);
const target = path.join(root, `${manifest.name}-${manifest.version}.vsix`);
fs.writeFileSync(target, archive);
const megabytes = (archive.length / 1024 / 1024).toFixed(2);
console.log(`${path.basename(target)}  ${files.length} files, ${megabytes} MB`);
