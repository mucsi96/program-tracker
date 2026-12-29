// Puts JSSpeccy 3 next to our player.html, unchanged from its GitHub release.
// The npm package can't be used, as it holds only the sources.
//
// Assets are published as immutable and these files have no content hash, so
// the folder's name has to change whenever anything in it does.
import { createHash } from "node:crypto"
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { unzipSync } from "fflate"

const release =
  "https://github.com/gasman/jsspeccy3/releases/download/v3.2/jsspeccy-3.2.zip"
const sha256 =
  "5434b5565da96a05089491f722c8fbcd8b3b70ab0277746309d2ee1db1fdbcb9"
const destination = join(import.meta.dirname, "../public/emulator/3.2-2")
const licence = "COPYING"

// The licence is written last, so with it the emulator is complete.
if (!existsSync(join(destination, licence))) {
  const response = await fetch(release)
  if (!response.ok) throw new Error(`${release} answered ${response.status}`)
  const zip = new Uint8Array(await response.arrayBuffer())
  const actual = createHash("sha256").update(zip).digest("hex")
  if (actual !== sha256) {
    throw new Error(`${release} has the checksum ${actual}, not ${sha256}`)
  }

  const files = unzipSync(zip, {
    filter: ({ name }) =>
      name === licence ||
      (name.startsWith("jsspeccy/") && !/(\/|\.map|\.DS_Store)$/.test(name)),
  })
  const { [licence]: licenceText, ...emulator } = files
  for (const [name, content] of [
    ...Object.entries(emulator),
    [licence, licenceText],
  ]) {
    const path = join(destination, name)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, content)
  }
}
