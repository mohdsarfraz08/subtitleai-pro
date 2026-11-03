/**
 * scripts/generate_icons.mjs
 * Generates valid PNG icons (16x16, 48x48, 128x128) using Node.js built-in zlib & fs.
 * No external dependencies needed.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function createPNG(width, height, r, g, b) {
  // Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8); // bit depth 8
  ihdrData.writeUInt8(6, 9); // color type 6: RGBA
  ihdrData.writeUInt8(0, 10); // compression 0
  ihdrData.writeUInt8(0, 11); // filter 0
  ihdrData.writeUInt8(0, 12); // interlace 0
  const ihdr = makeChunk('IHDR', ihdrData);

  // Raw image data: height scanlines. Each scanline has 1 filter byte (0) + width * 4 bytes (RGBA)
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(rowSize * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;
      // Draw a rounded gradient / banner look
      const isCorner =
        (x < 2 && y < 2) ||
        (x >= width - 2 && y < 2) ||
        (x < 2 && y >= height - 2) ||
        (x >= width - 2 && y >= height - 2);

      if (isCorner && width > 16) {
        rawData[pixelOffset] = 0;
        rawData[pixelOffset + 1] = 0;
        rawData[pixelOffset + 2] = 0;
        rawData[pixelOffset + 3] = 0;
      } else {
        // Gradient from indigo (#6366f1) to purple (#8b5cf6)
        const t = (x + y) / (width + height);
        rawData[pixelOffset] = Math.round(99 + (139 - 99) * t); // R
        rawData[pixelOffset + 1] = Math.round(102 + (92 - 102) * t); // G
        rawData[pixelOffset + 2] = Math.round(241 + (246 - 241) * t); // B
        rawData[pixelOffset + 3] = 255; // Alpha
      }
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const idat = makeChunk('IDAT', compressedData);
  const iend = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);

  const typeBuf = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuf, data]);

  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);

  return Buffer.concat([len, body, crc]);
}

// CRC32 table
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

[16, 48, 128].forEach((size) => {
  const buf = createPNG(size, size);
  const filePath = path.join(publicDir, `icon${size}.png`);
  fs.writeFileSync(filePath, buf);
  console.log(`Generated: ${filePath} (${size}x${size})`);
});

