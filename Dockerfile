FROM node:22-alpine AS web-build
WORKDIR /src
COPY econlab-src.tar.gz /tmp/econlab-src.tar.gz
RUN tar -xzf /tmp/econlab-src.tar.gz -C /src
WORKDIR /src/apps/web
RUN npm install --no-audit --no-fund && npm run build

FROM python:3.13-slim AS runtime
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ECONLAB_WEB_DIST=/app/apps/web/dist \
    PORT=10000
WORKDIR /app
COPY econlab-src.tar.gz /tmp/econlab-src.tar.gz
RUN tar -xzf /tmp/econlab-src.tar.gz -C /app \
    && pip install --no-cache-dir -r /app/services/api/requirements.txt \
    && rm -f /tmp/econlab-src.tar.gz
COPY --from=web-build /src/apps/web/dist /app/apps/web/dist
EXPOSE 10000
CMD ["sh", "-c", "uvicorn services.api.app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
