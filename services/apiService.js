const express = require('express')
const Promise = require('bluebird');
const { sqlService } = require('./sqlService')
const { loggerService } = require('./loggerService')
const { messageService } = require('./messageService')

let botObject = null;

function initApi(configAppPort, tgBot) {
    botObject = tgBot;
    //инициализация апи, для бота
    var cors = require('cors')
    const app = express()// http-сервер
    app.use(cors());
    app.use(express.json()) // чтобы сервер понимал запросы в формате json
    Promise.config({
        cancellation: true
    });
    // событие получения сообщения (POST /api/SendMessage) - от приложения на C#, запущенного планировщиком задач
    app.post('/api/v1/SendMessage', async (req, res) => {
        try {
            const data = req.body
            console.log(data)
            loggerService.LexLog('SendMessage', JSON.stringify(data), loggerService.LogLevel.Debug);
            if (data.userid === null || data.userid === undefined) {
                res.status(400).send('Invalid userid');
                return;
            }
            if (data.message === null || data.message === undefined) {
                res.status(400).send('Invalid message');
                return;
            }

            //botObject.sendMessage(data.userid, data.message);
            await messageService.LexBotSendMessage(botObject, data.userid, data.message);
            res.status(200).send();
        } catch (ex) {
            loggerService.LexLog('SendMessage', ex, loggerService.LogLevel.Debug);
            res.status(500).send('Server exception');
        }
    })

    app.get('/', (req, res) => {

        res.status(200).send('Universal bot api 1.0');
    })

    app.post('/api/v1/GetStateInfo', async (req, res) => {
        try {
            const data = req.body
            //console.log(data);
            loggerService.LexLog('GetStateInfo', JSON.stringify(data), loggerService.LogLevel.Debug);
            if (data.userid === null || data.userid === undefined) {
                res.status(400).send('Invalid userid');
                return;
            }
            if (data.botstate === null || data.botstate === undefined) {
                res.status(400).send('Invalid botstate');
                return;
            }
            let queryResult = await sqlService.SqlQuery('select cdate, answer_text from telegram_answers where bot_state like \'' + data.botstate + '\' and telegram_id = \'' + data.userid + '\' order by id desc')
            let reslutText = JSON.stringify(queryResult);
            res.status(200).send(reslutText);
        } catch (ex) {
            loggerService.LexLog('GetStateInfo', ex, loggerService.LogLevel.Debug);
            res.status(500).send('Server exception');
        }
    })

    const appPort = configAppPort || 8080 // 8080 - порт, на которое отправляет сообщение приложение на C#
    app.listen(appPort, () => {
        console.log(`listening on port ${appPort}`)
    })
}

module.exports = {
    apiService: {
        initApi,
    }
}