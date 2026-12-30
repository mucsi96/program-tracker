---
name: auth
description: Authentication and roles. Use when setting a route's access, showing the signed-in user, adding a role, or adding a route outside the gateway session.
---

# Authentication

A per-app gateway owns sign-in: oauth2-proxy behind Traefik ForwardAuth, holding the Entra ID session.

- The browser holds only the `__Host-session` cookie.
- The server is stateless and checks a bearer token on every request.
- The platform is provisioned in the p07 repository (`program_tracker.tf`). A new role, gateway exclusion or vault secret is a p07 change; list it in the proposal.

## Gateway routes

- **Documents**: the gateway signs the user in before serving any page.
- **`/api/*`**:
  - The gateway replaces the caller's `Authorization` and identity headers with `Bearer <access token>`.
  - It answers 401/403 itself, with no redirect.
  - Responses carry `Cache-Control: no-store`.
- **`/oauth2/*`** belongs to the proxy: `start`, `callback`, `sign_in`, `sign_out` (ends this app's session only), `userinfo`, `static`.
- **Static assets** are public, so they hold no user data.
- **Everything else** is reachable only inside the cluster.

## Access token

- Entra v2 token for `api://<api-client-id>/api-access`
- Issuer: `https://login.microsoftonline.com/<tenant>/v2.0`
- Audience: the API client ID
- `scp` contains `api-access`
- `roles`:
  - `readPrograms` for programs, listings, screenshots and tapes
  - `manageDevices` for creating, listing and revoking device tokens
  - `manageMessages` for writing and reading messages
- To add a role, declare it in p07 `register_api` and grant it to the test user in `test/mock-oidc.json` (`roles.owner`). Users get it at their next sign-in.

## Server

- Verify tokens as described in `server-stack` "Authentication". Identity comes only from the verified token.
- CSRF protection follows `server-stack` "CSRF": `/api` accepts only same-origin Fetch Metadata, so a request without it is rejected too.
- Use one role extractor per role.
- Vault secrets beyond what `config.rs` reads: `hostname`. Device tokens need no secret.

## Client

- Call relative `/api/...` URLs; the session cookie goes with them.
- Read the signed-in user from `GET /oauth2/userinfo` (`email`, `preferredUsername`, `additionalClaims.name`), for display only.
- Sign-in, sign-out and tokens belong to the gateway. The client holds no token and needs no auth library or auth storage.
- Hiding UI by role is cosmetic; the server enforces roles.

## Routes outside the session

Add one only when a spec requires it.

- **Gateway exclusion**:
  - An exact method and path in p07 `excluded_routes`. Ship it together with the p07 change.
  - The only exclusions are the routes for devices (`spectrum-launcher` on the ZX Spectrum):
    - `GET` and `POST /api/device/programs`
    - `PUT /api/device/programs/favorite`
    - `GET /api/device/messages`
    - `PUT /api/device/messages/read`
  - They authenticate with a device token:
    - 32 random bytes, base64url, shown once
    - only its SHA-256 is stored, so a lost token is replaced, never recovered
    - created and revoked by `manageDevices` users
    - can submit programs, read all of them, favorite or not, mark them as favorite, read the messages and mark them as read, and nothing else
  - Each route verifies the token in the `DeviceTokenHolder` extractor, and its exact path is exempt from the CSRF layer.
  - A missing, malformed, unknown or revoked token gets the same 401, and so does a platform token.

## Overrides

Where an installed skill suggests:

- browser OAuth or tokens in the client → the gateway and `/oauth2/userinfo`
- API sessions or login routes → stateless bearer verification
- CSRF tokens → the Fetch Metadata check
- trusting proxy identity headers → verifying the JWT
