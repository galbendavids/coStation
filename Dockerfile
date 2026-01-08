# Stage 1: Build Frontend
FROM node:18-alpine as frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Backend
FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./backend/

# Copy built frontend to backend static files (we need to configure FastAPI to serve this)
# Or we can just use a simple nginx or serving from fastapi
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

# Update main.py to serve static files
# We will do this via a small script or just edit main.py now.
# But for now, let's just make sure the container runs the backend.

ENV PORT=7860
EXPOSE 7860

CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "7860"]
