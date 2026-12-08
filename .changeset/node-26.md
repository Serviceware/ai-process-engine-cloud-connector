---
"@serviceware/cloud-connector": major
---

Run on Node.js 26 LTS instead of Node.js 24. The Node.js 26 permission model also restricts network access, so the connector and its health check now run with `--allow-net`; the inspector, FFI, and OpenSSL STORE loaders stay denied. Breaking: the Node.js 26 permission model blocks network access by default, so a Docker Compose `healthcheck` with its own `test` (`node --permission --allow-fs-read=/app/ runtime/health-check.ts`) fails with `ERR_ACCESS_DENIED` and marks the container unhealthy. Remove the `test` line before or during the upgrade; the image provides the health check command, and your `interval`, `timeout`, `retries`, and `start_period` still apply. This works with both the current and the new image. The templates no longer override the health check.
