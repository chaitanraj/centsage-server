FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

COPY .env .env

RUN npx prisma generate

EXPOSE 5000

CMD ["node", "server.js"]