const { Client } = require('pg');
const { config } = require('../../helper/globals');

/**
 * 
 * @param {string} query текст исполняемого запроса
 * @param {number} res_index индекс результирующего набора данных из запроса
 * @returns {[any]} null - если возникла ошибка или нет подключения к бд, иначе массив данных из запроса
 */
async function SqlQuery(query, res_index = null) {
    try {

        const client = new Client(config.db)
        await client.connect()

        const res = await client.query(query, [])
        await client.end()
        return res_index === null ? res.rows : res[res_index].rows;
    } catch (err) {
        console.error(err);
        throw new Error('SqlQuery error');
    }
    return null;
}


module.exports = {
    SqlQuery,
};