# Stage 1: Build React app
FROM node:18-alpine AS frontend-build

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install --legacy-peer-deps
COPY frontend/ .
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
RUN npm run build

# Stage 2: Backend + Final image
FROM python:3.13.7-slim

# Set environment variables
ENV DATA_PATH=/app/data \
    FRONTEND_PATH=/app/static \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install backend dependencies
COPY backend/pyproject.toml backend/uv.lock ./
RUN pip install uv && \
    uv sync --frozen --no-dev

# Copy backend source
COPY backend/ .

# Copy frontend build
COPY --from=frontend-build /app/frontend/dist /app/static

# Expose backend port
EXPOSE 8000

CMD ["uv", "run", "--no-dev", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]