// Өгөгдлийн сантай холбогдох тохиргоо
require('dotenv').config({ quiet: true }); // .env файлаас DATABASE_URL-ийг process.env руу уншина
const { Pool } = require('pg');              // PostgreSQL-д холбогдох сан

if (!process.env.DATABASE_URL) {             // .env эсвэл орчны хувьсагч байхгүй бол шууд зогсоно
  throw new Error('DATABASE_URL тохируулаагүй байна (.env файлыг шалгана уу)');
}

// Connection string-ээс sslmode, channel_binding-ийг салгаж, pg-д ойлгомжтой тохиргоо болгоно.
// (pg сан эдгээрийг URL-ээс шууд уншдаггүй тул доор тусад нь өгнө)
const url = new URL(process.env.DATABASE_URL);
const sslmode = url.searchParams.get('sslmode');                       // Neon: require
const channelBinding = url.searchParams.get('channel_binding');        // Neon: require
url.searchParams.delete('sslmode');
url.searchParams.delete('channel_binding');

const pool = new Pool({
  connectionString: url.toString(),
  ssl: sslmode && sslmode !== 'disable' ? { rejectUnauthorized: true } : false, // SSL-ээр шифрлэж, серверийн сертификатыг шалгана
  enableChannelBinding: channelBinding === 'require',                  // SCRAM-SHA-256-PLUS: нууц үгийг илүү найдвартай шалгана
  max: 5,                                                              // зэрэг нээх холболтын дээд тоо
});

module.exports = pool;
