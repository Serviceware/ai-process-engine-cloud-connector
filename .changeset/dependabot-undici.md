---
"@serviceware/cloud-connector": patch
---

Update undici from 7.30.2 to 7.30.5.
Fixes a connector crash when a target server closes the connection while a forwarded response is still streaming (CVE-2026-141997), and fails a request through an HTTPS proxy when the proxy drops the tunnel instead of retrying it forever.
