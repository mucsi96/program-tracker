#!/bin/bash

set -euo pipefail

: "${AZURE_KEYVAULT_NAME:?Environment variable AZURE_KEYVAULT_NAME is required}"
: "${SERVER_IMAGE:?Set the versioned server image to deploy}"
if [[ ! "$SERVER_IMAGE" =~ ^ghcr\.io/.+(:[1-9][0-9]*|@sha256:[a-f0-9]{64})$ ]]; then
    printf '%s\n' 'SERVER_IMAGE must use GHCR with a release version or sha256 digest.' >&2
    exit 1
fi

# Must match the names the platform infrastructure created for this app. Its
# forward auth sends the devices' submissions to the Service SERVER_RELEASE_NAME.
NAMESPACE=program-tracker
SERVER_RELEASE_NAME=program-tracker-server
CLIENT_RELEASE_NAME=program-tracker-client
SERVICE_ACCOUNT_NAME=program-tracker-api-workload-identity

AZURE_KEYVAULT_ENDPOINT="https://${AZURE_KEYVAULT_NAME}.vault.azure.net/"

# Keep the kubeconfig in RAM and delete it on exit.
KUBECONFIG=$(mktemp /dev/shm/kubeconfig.XXXXXX)
export KUBECONFIG
trap 'rm -f "$KUBECONFIG"' EXIT

NAMESPACE=$NAMESPACE "$(dirname "$0")/pull_kubeconfig.sh"

secret() {
    az keyvault secret show --vault-name "$AZURE_KEYVAULT_NAME" --name "$1" --query value -o tsv
}

HOSTNAME=$(secret hostname)
API_CLIENT_ID=$(secret api-client-id)
AUTH_CONFIG=$(secret forward-auth-config)
AUTH_RELEASE=$(jq -er '.release_name | select(type == "string" and length > 0)' <<<"$AUTH_CONFIG")
PROXY_AUTH=$(jq -ce '.auth | select(.proxyService | type == "string" and length > 0) | select(.proxyPort | type == "number") | select(.mode == "api-token")' <<<"$AUTH_CONFIG")
CLIENT_STORAGE_CONFIG=$(secret client-storage-config)
CLIENT_ORIGIN=$(jq -er '.hostname | select(test("^[a-z0-9.-]+\\.web\\.core\\.windows\\.net$"))' <<<"$CLIENT_STORAGE_CONFIG")

echo "Updating Helm repositories..."
helm repo add mucsi96 https://mucsi96.github.io/k8s-helm-charts --force-update

# Look versions up in https://mucsi96.github.io/k8s-helm-charts/index.yaml.
serverChartVersion=8.0.0
staticClientAppChartVersion=6.0.0

helm status "$AUTH_RELEASE" --namespace "$NAMESPACE" >/dev/null
helm show chart mucsi96/rust-app --version "$serverChartVersion" >/dev/null
helm show chart mucsi96/static-client-app --version "$staticClientAppChartVersion" >/dev/null

echo "Deploying server: $SERVER_IMAGE using rust-app chart $serverChartVersion"

# Memory is sized from the server image measured in the test pod with cgroup
# memory.current/peak (2026-12-27): about 3Mi idle after startup and migrations,
# as Daily News' and Film Tracker's servers use in production, and a peak of
# 29Mi while 20 concurrent clients sent 300 submissions of nearly the largest
# size and read 5,000 times. The 16Mi request covers idle and everyday use by
# one device and one reader; the 128Mi limit leaves ample room for such a burst.
# CPU has no limit, so startup is never throttled. The limit is left out rather
# than set to `null`: Helm 4 renders `cpu: null`, which server-side apply reads
# as 0.
helm upgrade "$SERVER_RELEASE_NAME" mucsi96/rust-app \
    --install \
    --reset-values \
    --namespace "$NAMESPACE" \
    --version "$serverChartVersion" \
    --set-string image="$SERVER_IMAGE" \
    --set host="$HOSTNAME" \
    --set-json auth="$PROXY_AUTH" \
    --set clientId="$API_CLIENT_ID" \
    --set serviceAccountName="$SERVICE_ACCOUNT_NAME" \
    --set env.AZURE_KEYVAULT_ENDPOINT="$AZURE_KEYVAULT_ENDPOINT" \
    --set resources.requests.memory=16Mi \
    --set resources.requests.cpu=10m \
    --set resources.limits.memory=128Mi \
    --wait

echo "Updating client gateway using static-client-app chart $staticClientAppChartVersion"

helm upgrade "$CLIENT_RELEASE_NAME" mucsi96/static-client-app \
    --install \
    --reset-values \
    --namespace "$NAMESPACE" \
    --version "$staticClientAppChartVersion" \
    --set-string staticOrigin="$CLIENT_ORIGIN" \
    --set host="$HOSTNAME" \
    --set-json auth="$PROXY_AUTH" \
    --wait
