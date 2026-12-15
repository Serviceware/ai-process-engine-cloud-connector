# Changelog

All notable changes to the Serviceware AI Process Engine - Cloud Connector are
documented in this file. Releases follow
[Semantic Versioning](https://semver.org/).

## 1.2.1 - 2026-12-15

### Fixed

- Update undici from 7.30.2 to 7.30.5. Fixes a connector crash when a target server closes the connection while a forwarded response is still streaming (CVE-2026-141997), and fails a request through an HTTPS proxy when the proxy drops the tunnel instead of retrying it forever.

## 1.2.0 - 2026-12-11

### Added

- Send the connector version, and an optional instance name from `CLOUD_CONNECTOR_INSTANCE_NAME`, to the platform when connecting.

### Fixed

- Run on Node.js 24.23.0 instead of 24.22.3.
- The image no longer contains npm or Corepack. The connector needs only Node.js, and removing them drops their bundled packages and the vulnerabilities reported in them.
- The Docker Compose templates use the health check built into the image instead of their own `healthcheck` command. If you copied a template, remove the `test` line from its `healthcheck` block; the image provides the command and your timings still apply. A health check command of your own has to match the permission flags of the image version and breaks with the upcoming Node.js 26 upgrade.

## 1.1.1 - 2026-11-30

### Fixed

- Close the previous platform connection when Serviceware AI Process Engine does not answer the connector's close frame within one second. Before, that connection stayed open after a reconnect and silently dropped requests the platform still sent on it. When the platform sends a close frame and then leaves the connection open, the connector now closes it at the next heartbeat plus one second; before, it stayed open, and with the heartbeat timeout disabled the connector never reconnected. A connection whose peer stays silent past the heartbeat timeout is now replaced without waiting for the drain, close frames carry code 1000 with a reason, and the Compose templates and `docker run` example allow 35 seconds to stop so the drain can finish.
- Keep `CLOUD_CONNECTOR_MAX_CONCURRENT_REQUESTS` across reconnects, and cancel forwarded requests whose platform connection is closing. Requests still running when the drain times out, or when the platform connection closes, are now cancelled instead of running until their forwarding timeout, because their responses can no longer reach the platform. Before, a new connection could start another full set of requests while the old ones still ran, so internal targets could receive more requests than the limit allows.
- Run on Node.js 24.22.3 instead of 24.22.1.
- Update undici from 7.30.0 to 7.30.2. This fixes two ways a malicious or compromised HTTPS target could crash the connector: TLS 1.2 renegotiation with a certificate for another host name (CVE-2026-87018) and responses with more than five content codings (CVE-2026-109869).
- Reject an `http:` control-plane issuer when the Cloud host uses `https:`, validate OAuth2 issuers from environment variables before requesting tokens, reject fragments in OAuth2 issuers, apply header remove, set, and add operations across matching rules in order, and report invalid OAuth2 token responses, failed health checks, and failed response bodies with clear errors.

## 1.1.0 - 2026-10-22

### Added

- Run the Cloud Connector on Node.js 24 instead of Deno. The container image is based on the Node.js 24 `bookworm-slim` image and keeps file access restricted with the Node.js permission model. The configuration format is unchanged. The container now runs as uid 1000 instead of 1993, so mounted configuration files must be readable by uid 1000. Trust an internal certificate authority with `NODE_EXTRA_CA_CERTS` instead of `DENO_CERT`. `HTTP_PROXY`, `HTTPS_PROXY`, and `NO_PROXY` still apply; `HTTP_PROXY` now also covers HTTPS targets when `HTTPS_PROXY` is unset, and `NO_PROXY` does not accept CIDR ranges. URLs with embedded credentials are no longer accepted for `CLOUD_CONNECTOR_HOST` or OAuth2 issuers.

### Fixed

- Run on Node.js 24.22.1 to stop trusting the compromised eMudhra certificate authorities. In October 2026 the private keys of eight eMudhra intermediate certificate authorities were exposed, so anyone holding them can issue certificates that look valid for any host name. Node.js checks TLS certificates against the root certificates built into its binary and does not check revocation, so earlier Cloud Connector images keep trusting certificates issued with those keys. Node.js 24.22.1 removes three emSign root certificates and rejects certificate chains that contain one of the compromised keys. This protects the connection to the AI Process Engine and to forwarded targets against interception by an attacker who holds one of these keys. Update all deployments to this release. Running the connector outside the container image now requires Node.js 24.22.1 or later.

## 1.0.2 - 2026-10-06

### Fixed

- Use the authentication issuer returned by the Cloud context without comparing
  it to the Cloud Connector host or a fixed identity-provider domain.

## 1.0.1 - 2026-09-28

### Fixed

- Allow Cloud Connector authentication through Serviceware SSO, publish `latest`
  with each new release, and keep non-pullable provenance attestations out of
  GHCR image tags.

## 1.0.0 - 2026-09-21

### Major changes

- Publish the first stable Cloud Connector release with hot-reloadable YAML
  forwarding, default-deny outbound rules, and a multi-platform container image.

## 0.1.0 - 2026-08-31

### Added

- Added one complete, mounted `cloud-connector.yml` for connection, logging, and
  ordered target-regex forwarding rules.
- Hot reloads validated YAML changes without restarting the container or
  application.
- Keeps the last-known-good snapshot when a file update is unreadable or
  invalid.
- Reconnects only when socket-level YAML settings change; forwarding and log
  settings switch in place.
- Supports Basic, Bearer, and OAuth 2.0 client-credentials authentication for
  forwarded requests, including environment-backed secrets and token caching.

### Security

- Denies workload HTTP access unless a complete target URL matches at least one
  forwarding rule.
- Revalidated every HTTP redirect target before following it and limited
  redirect chains to 20 hops.
- Removed authorization, proxy authorization, and cookie credentials when a
  redirect crosses an origin boundary.
- Kept the required Serviceware AI Process Engine OAuth and WebSocket
  control-plane traffic outside the workload policy.
- Added the stable `OUTBOUND_URL_NOT_ALLOWED` runtime error code.

### Changed

- Limited the connector to declarative YAML forwarding; executable customer
  customization and the local inbound WebSocket endpoint are not supported.
- Derives the Serviceware WebSocket URL from `CLOUD_CONNECTOR_HOST` and the
  connection purpose, which defaults to `main`.
- Pinned maintained container examples to `0.1.0` instead of `latest`.

### Fixed

- Corrected the container health-check path.
- Cached production dependencies with the runtime configuration so the Docker
  build context no longer references templates that are not copied into the
  image.
- Removed package metadata from application templates to avoid misleading Deno
  package-export warnings.
