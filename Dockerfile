# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

FROM base AS deps
# Build needs TypeScript, Prisma CLI and Tailwind (devDependencies).
COPY package.json package-lock.json .npmrc ./
COPY prisma ./prisma
RUN npm ci --include=dev

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Public values only. Secrets are runtime settings in the panel.
ARG NEXT_PUBLIC_GOOGLE_API_KEY
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
ARG NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID
ARG NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
ARG NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY
ARG NEXT_PUBLIC_NOMINATIM_BASE_URL
ARG NEXT_PUBLIC_OSRM_BASE_URL
ARG BUILD_NODE_OPTIONS=--max-old-space-size=3072
# Dummy URLs exist only during compilation; no production DB access.
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build \
    TENANT_DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build \
    NEXTAUTH_URL=http://localhost:3000 SKIP_ENV_VALIDATION=true \
    NODE_OPTIONS="$BUILD_NODE_OPTIONS" npm run build:icp

# Optional administrative image. Use as a one-off task, never as the web service.
# It includes Prisma CLI/tsx and the guarded bootstrap/restore tools.
FROM deps AS admin
COPY . .
RUN DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build \
    TENANT_DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build npm run db:generate
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
CMD ["node", "tools/database/bootstrap-empty.mjs"]

FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
# Bookworm provides pg_dump 15. Confirm compatibility with the target DB.
RUN apt-get update && apt-get install -y --no-install-recommends postgresql-client \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 1001 nodejs \
    && useradd --uid 1001 --gid nodejs --create-home nextjs
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
# Explicitly retain both generated clients and their Linux engines.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=nextjs:nodejs /app/src/generated/tenant-client ./src/generated/tenant-client
USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/api/health', {redirect:'error'}).then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "server.js"]
