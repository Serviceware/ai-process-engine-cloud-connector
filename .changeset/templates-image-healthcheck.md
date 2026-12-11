---
"@serviceware/cloud-connector": patch
---

The Docker Compose templates use the health check built into the image instead of their own `healthcheck` command. If you copied a template, remove the `test` line from its `healthcheck` block; the image provides the command and your timings still apply. A health check command of your own has to match the permission flags of the image version and breaks with the upcoming Node.js 26 upgrade.
