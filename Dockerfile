
# frontend 

FROM node:22-alpine AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build


# backend

FROM golang:1.26-alpine AS backend
WORKDIR /src/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/koto .


# data

FROM alpine:3.22
RUN addgroup -S -g 10001 koto && adduser -S -D -H -u 10001 -G koto koto \
  && mkdir -p /data \
  && chown koto:koto /data
WORKDIR /app
COPY --from=backend /out/koto /app/koto
COPY --from=frontend /src/frontend/dist /app/frontend/dist
ENV KOTO_STATIC_DIR=/app/frontend/dist \
    KOTO_DATABASE_PATH=/data/koto.db \
    PORT=8080 \
    KOTO_ENV=production \
    KOTO_COOKIE_SECURE=true
VOLUME ["/data"]
EXPOSE 8080
USER koto
ENTRYPOINT ["/app/koto"]
