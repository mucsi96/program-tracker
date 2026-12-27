# Program Tracker

Program Tracker shows me the programs my son writes on his
[ZX Spectrum](https://github.com/mucsi96/zx-spectrum), a Raspberry Pi that boots straight into the Fuse
emulator.

He presses one key on the Spectrum to submit a program. I then see it in the browser: the listing with
syntax highlighting, the day he sent it, a screenshot of what it did, and its earlier versions. I can also
run it right there, in an emulator on the page.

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
