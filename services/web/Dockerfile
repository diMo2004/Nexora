FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY services/web/package.json services/web/package.json
COPY services/api/package.json services/api/package.json
RUN npm install
COPY services/web services/web
WORKDIR /app/services/web
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
