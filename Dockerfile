FROM node:26.14.0-bookworm-slim@sha256:c54438ba7af5c051f986abcbd084d07111a0c442343f3c27941806a4dddcb57c

LABEL org.opencontainers.image.title="Serviceware AI Process Engine - Cloud Connector" \
    org.opencontainers.image.description="Connects Serviceware AI Process Engine to internal HTTP services" \
    org.opencontainers.image.source="https://github.com/Serviceware/ai-process-engine-cloud-connector" \
    org.opencontainers.image.documentation="https://github.com/Serviceware/ai-process-engine-cloud-connector/blob/main/docs/INSTALLATION.md" \
    org.opencontainers.image.licenses="MIT"

# Create app directory
WORKDIR /app

# Install production dependencies exactly as locked, then remove the package
# managers: the connector runs on node alone.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install --global corepack@0.36.0 \
    && corepack enable \
    && COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm install --frozen-lockfile --prod --ignore-scripts \
    && rm -rf "$(pnpm store path)" /root/.cache /root/.npm \
    && corepack disable \
    && rm -rf /usr/local/lib/node_modules /usr/local/bin/corepack /usr/local/bin/npm /usr/local/bin/npx

COPY runtime/ ./runtime/

ARG VERSION
RUN if [ -n "${VERSION}" ]; then printf '%s\n' "${VERSION}" > version; fi

# Non-root user (Node image uses uid 1000)
USER node

# Expose default port
EXPOSE 8080

# Health check (liveness) on the connector's fixed internal probe port.
# start-period covers the initial WebSocket connect so the container is not
# marked unhealthy while it is still establishing the first connection.
HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
    CMD node --permission --allow-net --allow-fs-read=/app/ runtime/health-check.ts || exit 1

# Start the connector. The permission model grants network access and file
# reads of the application and the mounted configuration; no writes, child
# processes, workers, native addons, WASI, FFI, or inspector.
CMD ["node", "--permission", "--allow-net", "--allow-fs-read=/app/", "--allow-fs-read=/config/", "runtime/main.ts"]
