# Program Tracker

Program Tracker shows me the programs my son writes on his
[ZX Spectrum](https://github.com/mucsi96/zx-spectrum), a Raspberry Pi that boots straight into the Fuse
emulator.

It keeps all his programs: the Spectrum lists and opens them from here, and `SAVE` stores them here. He presses
one key to mark a program as favorite, and I see only his favorites in the browser: the listing with syntax
highlighting, the day he saved it, a screenshot of what it did, and its earlier versions. I can also run it
right there, in an emulator on the page.

It starts with Sinclair BASIC. Other languages can follow.

Status: planned. The work is specified with [OpenSpec](https://github.com/Fission-AI/OpenSpec) in
`openspec/` and built in small, reviewed steps (see `AGENTS.md`).

## Development

Install Rust and Node at the versions in `server/rust-toolchain.toml` and `.nvmrc`, and Podman. Then:

```bash
scripts/install_dependencies.sh  # each package's dependencies and the test browser
scripts/pod_up.sh                # builds the server and the client, starts the test pod
(cd client && npm test)          # unit tests
(cd test && npm test)            # end-to-end tests against the pod
scripts/pod_down.sh
```

## License

[MIT](LICENSE)

The web app runs programs in [JSSpeccy 3](https://github.com/gasman/jsspeccy3) by Matt Westcott, which is
licensed under the [GPL version 3](https://github.com/gasman/jsspeccy3/blob/v3.2/COPYING). It isn't in this
repository: the build downloads release 3.2 and serves it unchanged, with its licence, as a page separate from
the app. It includes the ROMs of the ZX Spectrum. Amstrad have kindly given their permission for the
redistribution of their copyrighted material but retain that copyright.
