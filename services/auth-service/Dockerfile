
# -------- Base Image --------
FROM node:20-alpine

# -------- Create App Directory --------
WORKDIR /app

# -------- Install Dependencies --------
COPY package*.json ./
RUN npm ci --only=production

# -------- Copy Source Code --------
COPY src ./src

# -------- Runtime Configuration --------
ENV NODE_ENV=production
EXPOSE 3001

# -------- Start Application --------
CMD ["node", "src/index.js"]

