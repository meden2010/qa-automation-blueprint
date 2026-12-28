FROM mcr.microsoft.com/playwright:v1.50.0-noble

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

CMD ["sh", "-c", "npm run typecheck && npm run test:unit && npm run test:e2e"]
