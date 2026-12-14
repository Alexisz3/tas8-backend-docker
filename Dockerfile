# Etapa 1: instalar únicamente las dependencias de ejecución.
FROM node:22-alpine AS dependencies

WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev

# Etapa 2: imagen final pequeña para ejecutar el backend.
FROM node:22-alpine AS production

WORKDIR /app
ENV NODE_ENV=production

COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src

# El usuario node evita ejecutar la aplicación como root.
USER node
EXPOSE 3000

CMD ["node", "src/server.js"]
