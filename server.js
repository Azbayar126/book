const express = require('express');      // веб сервер үүсгэх сан
const pool = require('./db');             // Neon PostgreSQL-ийн холболт (db.js)
const app = express();                    // апп үүсгэнэ
const PORT = process.env.PORT || 3020;    // порт: орчны хувьсагч эсвэл 3020

// Бүх баганыг буцаана. "*" ашигласан тул cover_url зэрэг шинэ багана нэмэхэд кодоо өөрчлөх шаардлагагүй.
const COLUMNS = '*';

app.use(express.static('public'));                          // public/ доторх index.html, style.css, app.js-ийг үйлчилнэ (http://localhost:3020)

app.get('/api/health', async (req, res) => {                // API болон DB ажиллаж байгаа эсэхийг шалгана
  await pool.query('SELECT 1');                             // DB руу хамгийн энгийн query явуулна
  res.json({ message: 'Номын API ажиллаж байна', db: 'connected' });
});

app.get('/api/books', async (req, res) => {                 // GET /api/books: бүх ном
  const { rows } = await pool.query(`SELECT ${COLUMNS} FROM books ORDER BY id`);
  res.json(rows);                                           // мөрүүдийг JSON массив болгон буцаана
});

app.get('/api/books/:id', async (req, res) => {             // GET /api/books/1 гэх мэт: :id нь хувьсах хэсэг
  const id = Number(req.params.id);                         // URL-ээс id-г тоо болгон авна
  if (!Number.isInteger(id) || id < 1) {                    // тоо биш эсвэл 1-ээс бага бол
    return res.status(400).json({ error: 'id буруу байна' });
  }
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM books WHERE id = $1`,           // $1 = параметр: SQL injection-оос хамгаална
    [id]
  );
  if (rows.length === 0) {                                  // олдоогүй бол
    return res.status(404).json({ error: 'Ном олдсонгүй' }); // 404 статус, алдааны мессеж буцаана
  }
  res.json(rows[0]);                                        // олдсон бол тэр номыг буцаана
});

app.use((err, req, res, next) => {                          // DB-тэй холбогдож чадахгүй зэрэг алдааг барина
  console.error(err.message);
  res.status(500).json({ error: 'Серверийн алдаа' });       // нууц мэдээлэл (connection string) хэрэглэгчид харуулахгүй
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
