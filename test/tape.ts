// Node only: tapes written for the tests, as the Spectrum's launcher sends them.

/** The Spectrum's one-byte codes for the keywords the test programs use. */
const keywords: Record<string, number> = {
  THEN: 0xcb,
  PAPER: 0xda,
  INPUT: 0xee,
  IF: 0xfa,
  CLS: 0xfb,
};

/** A TAP file that runs the Sinclair BASIC program from its first line once loaded. */
export function tape(name: string, listing: string): Buffer {
  const lines = listing.split("\n").map((line) => {
    const [, number, code] = /^(\d+) (.*)$/.exec(line)!;
    return { number: Number(number), code: Buffer.concat([tokenise(code), Buffer.from([0x0d])]) };
  });
  const program = Buffer.concat(
    lines.flatMap(({ number, code }) => [Buffer.from([number >> 8, number & 0xff]), word(code.length), code]),
  );
  // Type 0 is a BASIC program; its length comes again because no variables follow it.
  const header = [Buffer.from([0]), Buffer.from(name.padEnd(10)), word(program.length), word(lines[0].number)];
  return Buffer.concat([block(0x00, Buffer.concat([...header, word(program.length)])), block(0xff, program)]);
}

/** Keywords become their code, and every number is followed by its value. Spaces are dropped. */
function tokenise(code: string): Buffer {
  return Buffer.concat(
    (code.match(/[A-Z]+|\d+|\S/g) ?? []).map((part) => {
      if (part in keywords) return Buffer.from([keywords[part]]);
      if (/^\d/.test(part)) {
        return Buffer.concat([Buffer.from(part), Buffer.from([0x0e, 0, 0]), word(Number(part)), Buffer.from([0])]);
      }
      return Buffer.from(part);
    }),
  );
}

function block(flag: number, body: Buffer): Buffer {
  const checksum = body.reduce((sum, byte) => sum ^ byte, flag);
  return Buffer.concat([word(body.length + 2), Buffer.from([flag]), body, Buffer.from([checksum])]);
}

function word(value: number): Buffer {
  const bytes = Buffer.alloc(2);
  bytes.writeUInt16LE(value);
  return bytes;
}
