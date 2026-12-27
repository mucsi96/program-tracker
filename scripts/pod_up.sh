#!/bin/bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
# One pod per checkout, so worktrees never replace each other's pod.
CHECKOUT="$(basename "$PROJECT_DIR" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9-]/-/g')"
POD_NAME="program-tracker-test-$CHECKOUT"
# test-pod.yaml with this checkout's pod name; pod_down.sh takes the pod down with it.
POD_YAML="$PROJECT_DIR/test/.pod.yaml"
# Where the pod is, for the test suite (test/pod.ts), pod_down.sh and CI.
POD_ENV="$PROJECT_DIR/test/.pod.env"
MAX_WAIT=120

# The pod's hostPath volumes are relative to the project root.
cd "$PROJECT_DIR"

SERVER_IMAGE="localhost/program-tracker-server:test"
if [ "${SKIP_BUILD:-}" = "1" ]; then
  echo "Skipping the image and client builds (SKIP_BUILD=1)..."
else
  echo "Building the server image and the client..."
  IID_FILE="$(mktemp)"
  trap 'rm -f "$IID_FILE"' EXIT
  podman build --iidfile "$IID_FILE" -t "$SERVER_IMAGE" "$PROJECT_DIR/server" &
  server_build=$!
  (cd "$PROJECT_DIR/client" && npm ci && npm run build) &
  client_build=$!
  wait "$server_build"
  wait "$client_build"
  # The pod runs this build by its ID, even when another checkout moves the tag meanwhile.
  SERVER_IMAGE="$(cat "$IID_FILE")"
fi

if [ ! -f "$PROJECT_DIR/client/dist/index.html" ]; then
  echo "client/dist has no build; run without SKIP_BUILD=1" >&2
  exit 1
fi

echo "Cleaning up existing pod..."
"$PROJECT_DIR/scripts/pod_down.sh"
sed \
  -e "s/^  name: program-tracker-test\$/  name: $POD_NAME/" \
  -e "s|image: localhost/program-tracker-server:test\$|image: $SERVER_IMAGE|" \
  "$PROJECT_DIR/test/test-pod.yaml" > "$POD_YAML"
grep -q "^  name: $POD_NAME\$" "$POD_YAML"
grep -q "image: $SERVER_IMAGE\$" "$POD_YAML"

echo "Starting pod $POD_NAME..."
# Podman picks a free host port for each, on 127.0.0.1 only, so pods of other
# checkouts and apps never clash and the test database stays off the network.
podman kube play \
  --publish 127.0.0.1::80 \
  --publish 127.0.0.1::5432 \
  --publish 127.0.0.1::8153 \
  "$POD_YAML"

# The host port Podman chose for a container port, read from "127.0.0.1:<port>".
host_port() {
  local address
  address="$(podman port "$POD_NAME-$1" "$2")"
  echo "${address##*:}"
}

# Written before the health checks, so CI can collect the logs of a pod that never became healthy.
BASE_URL="http://localhost:$(host_port traefik 80)"
cat > "$POD_ENV" <<ENV
POD_NAME=$POD_NAME
BASE_URL=$BASE_URL
DB_PORT=$(host_port db 5432)
OIDC_URL=http://localhost:$(host_port mock-oidc 8153)
ENV

container_state() {
  podman inspect "$1" \
    --format 'status={{.State.Status}} exit={{.State.ExitCode}} error={{.State.Error}}' \
    2>&1 || true
}

CONTAINERS=$(podman pod inspect "$POD_NAME" --format '{{range .Containers}}{{.Name}} {{end}}')

dump_logs() {
  for c in $CONTAINERS; do
    echo "$c" | grep -q "infra" && continue
    echo "=== $c === $(container_state "$c")"
    podman logs "$c" 2>&1 | tail -20
  done
}

echo "Waiting for all containers to become healthy..."
for container in $CONTAINERS; do
  echo "$container" | grep -q "infra" && continue
  echo "  Waiting for $container..."
  ELAPSED=0
  # Run the probe on demand: some Podman setups never schedule healthchecks,
  # so .State.Health.Status alone may never become "healthy".
  until podman healthcheck run "$container" > /dev/null 2>&1; do
    if [ "$(podman inspect "$container" --format '{{.State.Status}}' 2>/dev/null)" = "exited" ]; then
      echo "$container exited before becoming healthy: $(container_state "$container")"
      dump_logs
      exit 1
    fi
    if [ "$ELAPSED" -ge "$MAX_WAIT" ]; then
      echo "Timeout waiting for $container to become healthy: $(container_state "$container")"
      dump_logs
      exit 1
    fi
    sleep 2
    ELAPSED=$((ELAPSED + 2))
  done
  echo "  $container is healthy"
done

echo "All services are ready on $BASE_URL"
