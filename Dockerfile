FROM node:22-slim
WORKDIR /app
COPY . .
RUN cd frontend && npm install && npx vite build
ENV NODE_ENV=production PORT=3000 DB_PATH=/data/lemar.db
EXPOSE 3000
CMD ["node","server.js"]
