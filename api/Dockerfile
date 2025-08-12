FROM node:20-alpine
WORKDIR /app

# Copy manifest and tsconfig first (better caching)
COPY package*.json ./
COPY tsconfig.json ./

# Install deps (requires package-lock.json if using npm ci)
RUN npm ci

# Copy source and build
COPY src ./src
RUN npm run build

EXPOSE 4000
CMD ["npm", "start"]