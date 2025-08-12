FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
EXPOSE 5173
ENV VITE_API_BASE=${VITE_API_BASE}
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]