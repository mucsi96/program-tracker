// Node only: screenshots generated for the tests.
import { crc32, deflateSync } from "node:zlib";

/** Some of the Spectrum's bright colors, as `screenColor()` in app.ts reads them. */
export const colors = {
  blue: [0, 0, 255],
  red: [255, 0, 0],
};

/** A PNG of a Spectrum's screen with its border, 320x240, in a single color. */
export function screenshot(color: keyof typeof colors): Buffer {
  const [width, height] = [320, 240];
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  // 8 bits per channel, RGB.
  header.set([8, 2], 8);
  // Each row starts with its filter, 0 for none.
  const row = Buffer.concat([Buffer.alloc(1), Buffer.alloc(width * 3, Buffer.from(colors[color]))]);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type: string, data: Buffer): Buffer {
  const content = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(content));
  return Buffer.concat([length, content, checksum]);
}
