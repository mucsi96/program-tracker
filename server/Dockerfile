# Keep the Rust version in step with server/rust-toolchain.toml.
FROM docker.io/library/rust:1.100.1-bookworm AS build
WORKDIR /src
COPY . .
RUN cargo build --release --locked

FROM gcr.io/distroless/cc-debian12:nonroot
LABEL org.opencontainers.image.source="https://github.com/mucsi96/program-tracker"
WORKDIR /app
COPY --from=build /src/target/release/program-tracker-server /app/program-tracker-server
EXPOSE 8080
USER 65532:65532
ENTRYPOINT ["/app/program-tracker-server"]
