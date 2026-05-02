# Stage 1: Build Frontend
FROM node:18-alpine AS frontend-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: Setup Backend
FROM node:18-alpine
WORKDIR /app
COPY server/package*.json ./server/
RUN cd server && npm install

COPY server/ ./server/
COPY --from=frontend-builder /app/client/dist ./server/public

# Environment variables (JWT_SECRET must be injected at runtime via Secret Manager)
ENV PORT=8080
ENV NODE_ENV=production

EXPOSE 8080

CMD ["node", "server/src/index.js"]
