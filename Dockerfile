# Базовый образ Node.js
FROM node:18-alpine

# Установка рабочей директории внутри контейнера
WORKDIR /usr/src/app

# Копирование package.json и package-lock.json (если есть)
COPY package*.json ./

# Установка зависимостей
RUN npm install --production

# Копирование остальных файлов проекта
COPY . .

# Порт, который будет использоваться приложением
ENV PORT=3333

# Команда для запуска приложения
CMD ["node", "index.js"]