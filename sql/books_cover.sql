-- Номын хавтасны зургийн хаяг хадгалах багана нэмнэ (аль хэдийн байвал алгасна)
ALTER TABLE books ADD COLUMN IF NOT EXISTS cover_url TEXT;

-- Зураг оруулах жишээ (өөрийн номын id, зургийн хаягаар солиод ажиллуулна):
--   1) Интернэт дээрх зураг:
-- UPDATE books SET cover_url = 'https://example.com/zurag.jpg' WHERE id = 2;
--   2) Өөрийн компьютерээс: зургаа public/covers/ хавтсанд хуулаад
-- UPDATE books SET cover_url = '/covers/tungalag-tamir.jpg' WHERE id = 2;

-- Зургийг арилгах (автомат хавтас руу буцаах):
-- UPDATE books SET cover_url = NULL WHERE id = 2;

SELECT id, title, cover_url FROM books ORDER BY id;
