const mysql = require('mysql2/promise');
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'workhub',
  waitForConnections: true, connectionLimit: 10, dateStrings: true, decimalNumbers: false,
  timezone: '-06:00'
});
// Mantiene NOW() y columnas DATETIME consistentes con los horarios de Guatemala.
pool.on('connection', connection => connection.query("SET time_zone = '-06:00'"));
const query = async (sql, args=[]) => (await pool.execute(sql, args))[0];
async function transaction(fn) {
  for (let attempt=0; attempt<3; attempt++) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const value = await fn(conn);
      await conn.commit();
      return value;
    } catch(e) {
      await conn.rollback();
      if ((e.code === 'ER_LOCK_DEADLOCK' || e.code === 'ER_LOCK_WAIT_TIMEOUT') && attempt < 2) continue;
      throw e;
    } finally {conn.release();}
  }
}
module.exports = {pool, query, transaction};
