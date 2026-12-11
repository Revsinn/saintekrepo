FROM node:20-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV AUTO_DB_PUSH=true
ENV AUTO_SEED=true

# OpenSSL diperlukan oleh Prisma Query Engine pada Debian slim
RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Install dependencies terlebih dahulu agar memanfaatkan Docker layer cache
COPY package.json package-lock.json ./
COPY prisma/schema.prisma ./prisma/schema.prisma

RUN npm ci
RUN npx prisma generate

# Salin seluruh kode aplikasi (termasuk prisma/seed-data.json & prisma/sample-pdfs/)
COPY . .

# Build aplikasi Next.js untuk production
RUN npm run build

# Pastikan folder default storage/uploads & entrypoint executable
RUN mkdir -p /app/storage/uploads && chmod +x /app/docker-entrypoint.sh

EXPOSE 3000

CMD ["/app/docker-entrypoint.sh"]
