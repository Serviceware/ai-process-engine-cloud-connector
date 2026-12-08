---
"@serviceware/cloud-connector": major
---

Run on Node.js 26 LTS instead of Node.js 24. The Node.js 26 permission model also restricts network access, so the connector and its health check now run with `--allow-net`; the inspector, FFI, and OpenSSL STORE loaders stay denied. Breaking: a Docker Compose `healthcheck` that overrides the image health check with `node --permission --allow-fs-read=/app/ runtime/health-check.ts` now fails with `ERR_ACCESS_DENIED` and marks the container unhealthy. Remove that override to use the health check built into the image, or add `--allow-net` to it. The templates no longer override the health check.
