
const TelegramBot = require('node-telegram-bot-api');
const { bot, config } = require('./helper/globals');
const express = require('express')
const Promise = require('bluebird');
const { SqlQuery } = require('./services/sql/sqlProvider')
//добавляем все нужные команды боту

async function start() {

    const app = express()// http-сервер
    app.use(express.json()) // чтобы сервер понимал запросы в формате json

    Promise.config({
        cancellation: true
    });
    /**
     * обработка входящего сообщения боту
     */
    bot.on('message', async (msg) => { // событие - получени от пользователя сообщения
        try {
            const userId = msg.chat.id;
            if (msg.contact !== undefined) return;
            if (userId < 0) {
                //значит группа
                if (msg.text.indexOf('/start') >= 0) {
                    const allClients = await SqlQuery('delete from "Telegrams"; insert into "Telegrams"("Id", "TgId") select 1, \'' + userId + '\'; select * from "Telegrams"');
                    let message_result = await bot.sendMessage(userId, 'Я теперь в группе, буду уведомлять, кто принял заказ');
                }
                return;
            }
            if (msg.text.indexOf('/start') >= 0) // первый запуск чат-бота пользователем
            {
                const opts = {
                    reply_markup: {
                        keyboard: [
                            [{
                                text: "Отправить номер телефона боту",
                                request_contact: true
                            }]
                        ]
                        , 'resize_keyboard': true
                    }
                }
                let message_result = await bot.sendMessage(userId, 'Поделитесь с ботом контактом, что бы он мог вас узнать', opts);
            } else {
                let message_result = await bot.sendMessage(userId, 'Неизвестная команда');
            }

        }
        catch (ex) {
            console.error(ex);
        }
    });

    bot.on("contact", async (msg) => { // событие - получение от пользователя контакта
        try {
            console.log('\n  bot.on(\'contact\'  --------------------- \n');
            const userId = msg.chat.id;
            if (userId > 0){
                let phone = msg.contact.phone_number;//.replaceAll(' ', '').replaceAll('-', '').replaceAll('+7', '');
                //let state = await sql_provider.GetUserState(msg.chat.id);

                const allClients = await SqlQuery('select "SetTgPhone"(\'' + phone + '\', \'' + userId + '\')');

                if (allClients.length > 0 && allClients[0].SetTgPhone != null) {
                    let message_result = await bot.sendMessage(userId, 'Добрый день, ' + allClients[0].SetTgPhone, {
                        reply_markup: {
                            remove_keyboard: true // Удаляем клавиатуру
                        }
                    });
                } else {
                    let message_result = await bot.sendMessage(userId, 'Добрый день, номер телефона не найден в базе');
                }
            }
        }
        catch (ex) {
            console.error(ex);
        }
    });

    app.post('/api/SendMessage', async (req, res) => {
        try {
            const data = req.body
            console.log(data)
            await bot.sendMessage(data.userid, data.message);
            res.status(200).send();
        }
        catch (ex) {
            console.error(ex);
        }
    })

    const appPort = config.appPort || 8080 // 8080 - порт, на которое отправляет сообщение приложение на C#
    app.listen(appPort, () => {
        console.log(`listening on port ${appPort}`)
    })
    //apiService.initApi(config.appPort, bot);
}


start();