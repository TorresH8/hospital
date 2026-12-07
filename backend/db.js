//Importacion de dependencias de ejecucion de servidor y de bases de datos
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

//Configuracion de la base de datos
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Las bases de datos en la nube exigen conexión segura (DB_SSL=true en el hosting)
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  charset: 'utf8mb4',
  connectionLimit: 10,
  dateStrings: true
});

export default pool;