-- =====================================================================
-- books хүснэгт үүсгэх, жишээ өгөгдөл оруулах
-- Neon дээр: Dashboard -> SQL Editor -> энэ файлын агуулгыг хуулж Run дарна
-- =====================================================================

-- Хүснэгт аль хэдийн байвал алдаа гаргахгүй (дахин ажиллуулж болно)
CREATE TABLE IF NOT EXISTS books (
    id              SERIAL PRIMARY KEY,                       -- автоматаар өсөх дугаар (1, 2, 3 ...)
    title           VARCHAR(255) NOT NULL,                    -- номын нэр, заавал бөглөнө
    author          VARCHAR(150),                             -- зохиолч (тодорхойгүй бол NULL)
    genre           VARCHAR(80),                              -- төрөл: роман, түүх, жүжиг ...
    published_year  SMALLINT CHECK (published_year BETWEEN 1000 AND 2100), -- хэвлэгдсэн / бичигдсэн он
    pages           INTEGER CHECK (pages > 0),                -- хуудасны тоо, 0-ээс их
    language        VARCHAR(30) NOT NULL DEFAULT 'Монгол',    -- хэл, бичихгүй бол 'Монгол'
    isbn            VARCHAR(20) UNIQUE,                       -- ISBN код, давхардахгүй
    available       BOOLEAN NOT NULL DEFAULT TRUE,            -- номын санд байгаа эсэх
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()        -- мөр нэмэгдсэн цаг (автоматаар)
);

-- Жишээ өгөгдөл. Дахин ажиллуулахад давхардахгүйн тулд хүснэгт хоосон үед л оруулна.
INSERT INTO books (title, author, genre, published_year, language, available)
SELECT * FROM (VALUES
    ('Монголын нууц товчоо',  NULL,             'Түүх',  1240, 'Монгол', TRUE),
    ('Тунгалаг Тамир',        'Ч.Лодойдамба',   'Роман', 1962, 'Монгол', TRUE),
    ('Учиртай гурван толгой', 'Д.Нацагдорж',    'Жүжиг', 1934, 'Монгол', FALSE),
    ('Хөх судар',             'В.Инжинаш',      'Түүх',  NULL, 'Монгол', TRUE)
) AS v(title, author, genre, published_year, language, available)
WHERE NOT EXISTS (SELECT 1 FROM books);

-- Шалгах: бүх номыг харуулна
SELECT * FROM books ORDER BY id;
