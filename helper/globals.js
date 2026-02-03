
// файл создан для объявления двух констнт config и bot, которые используются во многих файлах
const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');

const config = JSON.parse(fs.readFileSync("app.json", "utf8")); // объект с текстами и типами сообщений
const bot = new TelegramBot(config.bot, { polling: true }); // объект класса TelegramBot

module.exports = { config, bot };
