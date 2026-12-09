// Writes and reads ZIP archives with Node alone: what a .vsix package is.
//
// Only what the package needs: entries stored or deflated, names in UTF-8, no ZIP64 (the package
// is far below its limits), no encryption.
import zlib from 'node:zlib';

const LOCAL_HEADER = 0x04034b50;
const DIRECTORY_HEADER = 0x02014b50;
const END_RECORD = 0x06054b50;

/**
 * @param {{name: string, data: Buffer}[]} entries
 * @returns {Buffer} the archive
 */
export function zip(entries) {
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBytes = Buffer.from(name, 'utf8');
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const stored = deflated.length >= data.length;
    const body = stored ? data : deflated;
    const fields = Buffer.alloc(26);
    fields.writeUInt16LE(20, 0); // version needed
    fields.writeUInt16LE(0x0800, 2); // names are UTF-8
    fields.writeUInt16LE(stored ? 0 : 8, 4);
    fields.writeUInt16LE(time, 6);
    fields.writeUInt16LE(date, 8);
    fields.writeUInt32LE(zlib.crc32(data) >>> 0, 10);
    fields.writeUInt32LE(body.length, 14);
    fields.writeUInt32LE(data.length, 18);
    fields.writeUInt16LE(nameBytes.length, 22);
    fields.writeUInt16LE(0, 24);
    const signature = Buffer.alloc(4);
    signature.writeUInt32LE(LOCAL_HEADER, 0);
    const local = Buffer.concat([signature, fields, nameBytes]);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(DIRECTORY_HEADER, 0);
    central.writeUInt16LE(20, 4); // version made by
    fields.copy(central, 6);
    central.writeUInt32LE(offset, 42);
    directory.push(central, nameBytes);
    parts.push(local, body);
    offset += local.length + body.length;
  }
  const directorySize = directory.reduce((total, part) => total + part.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(END_RECORD, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directorySize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...directory, end]);
}

/**
 * Reads every entry of an archive, checking each one against the size and the checksum the
 * archive records for it.
 *
 * @param {Buffer} archive
 * @returns {{name: string, data: Buffer}[]}
 */
export function unzip(archive) {
  // The end record closes the file; a comment may follow it.
  let end = archive.length - 22;
  while (end >= 0 && archive.readUInt32LE(end) !== END_RECORD) end -= 1;
  if (end < 0) throw new Error('Not a ZIP archive.');
  const count = archive.readUInt16LE(end + 10);
  let at = archive.readUInt32LE(end + 16);
  const entries = [];
  for (let index = 0; index < count; index += 1) {
    if (at + 46 > archive.length || archive.readUInt32LE(at) !== DIRECTORY_HEADER) {
      throw new Error('The directory of the archive is damaged.');
    }
    const flags = archive.readUInt16LE(at + 8);
    const method = archive.readUInt16LE(at + 10);
    const checksum = archive.readUInt32LE(at + 16);
    const packedSize = archive.readUInt32LE(at + 20);
    const size = archive.readUInt32LE(at + 24);
    const nameLength = archive.readUInt16LE(at + 28);
    const local = archive.readUInt32LE(at + 42);
    const name = archive.toString('utf8', at + 46, at + 46 + nameLength);
    at += 46 + nameLength + archive.readUInt16LE(at + 30) + archive.readUInt16LE(at + 32);

    if (flags & 1) throw new Error(`${name} is encrypted.`);
    if (local + 30 > archive.length || archive.readUInt32LE(local) !== LOCAL_HEADER) {
      throw new Error(`${name} is not where the directory says.`);
    }
    const start = local + 30 + archive.readUInt16LE(local + 26) + archive.readUInt16LE(local + 28);
    const body = archive.subarray(start, start + packedSize);
    let data;
    if (method === 0) data = Buffer.from(body);
    // Never inflates more than the entry says it holds.
    else if (method === 8) data = zlib.inflateRawSync(body, { maxOutputLength: Math.max(size, 1) });
    else throw new Error(`${name} is packed in a way this reader does not know (${method}).`);
    if (data.length !== size || zlib.crc32(data) >>> 0 !== checksum) throw new Error(`${name} is damaged.`);
    entries.push({ name, data });
  }
  return entries;
}
