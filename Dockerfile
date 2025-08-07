# -----------------------
# Stage 1: Node build stage
# -----------------------
FROM node:20-slim AS builder

WORKDIR /app

# Copy package and Tailwind entry file first
COPY package.json ./
COPY input.css ./

# Install only required dependencies
RUN npm install

# Copy the rest of the source files
COPY js ./js
COPY assets ./assets
COPY service-worker.js ./
COPY manifest.json ./
COPY config ./config
COPY *.html ./
COPY favicon.ico ./
COPY version.json ./

# Tailwind build (add content sources explicitly)
RUN npx tailwindcss -i ./input.css -o ./output.css --minify \
  --content "./*.html" \
  --content "./js/**/*.js" \
  --content "./config/**/*.js"


# -----------------------
# Stage 2: Python runtime stage
# -----------------------
FROM python:3.13-bullseye

WORKDIR /app
ENV PYTHONUNBUFFERED=1

# Copy frontend build output from builder
COPY --from=builder /app/output.css ./output.css
COPY --from=builder /app/js ./js
COPY --from=builder /app/assets ./assets
COPY --from=builder /app/manifest.json ./manifest.json
COPY --from=builder /app/service-worker.js ./service-worker.js
COPY --from=builder /app/config ./config
COPY --from=builder /app/*.html ./
COPY --from=builder /app/favicon.ico ./favicon.ico
COPY --from=builder /app/version.json ./version.json

EXPOSE 8300

# Serve static files via Python HTTP server
CMD ["python3", "-m", "http.server", "8300", "--bind", "0.0.0.0"]
