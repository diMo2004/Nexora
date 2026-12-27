FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
COPY services/web/package.json services/web/package.json
COPY services/api/package.json services/api/package.json
RUN npm ci
COPY services/web services/web
RUN chown -R node:node /app
USER node
WORKDIR /app/services/web
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
