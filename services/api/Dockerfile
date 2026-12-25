FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY services/web/package.json services/web/package.json
COPY services/api/package.json services/api/package.json
RUN npm install
COPY services/api services/api
WORKDIR /app/services/api
CMD ["npm", "run", "dev"]
