FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
COPY services/web/package.json services/web/package.json
COPY services/api/package.json services/api/package.json
RUN npm ci
COPY services/api services/api
RUN chown -R node:node /app
USER node
WORKDIR /app/services/api
CMD ["npm", "run", "dev"]
