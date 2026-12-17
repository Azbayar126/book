# Books API

Docker, Git хоёрыг сурах дадлагын ажил. Express дээр номын жагсаалт буцаадаг жижиг API бичээд Docker container дотор ажиллуулсан.

## Зориулалт

Номын жагсаалт болон нэг номыг id-аар нь буцаана. Номнууд **Neon** дээрх PostgreSQL өгөгдлийн сангийн `books` хүснэгтэд хадгалагдана.

- `GET /` - номын жагсаалтыг харуулах веб хуудас (`public/` хавтас)
- `GET /api/health` - API болон өгөгдлийн сан ажиллаж байгаа эсэх
- `GET /api/books` - бүх ном
- `GET /api/books/:id` - нэг ном, байхгүй бол 404

## Өгөгдлийн сан (Neon PostgreSQL)

1. Neon Dashboard → **SQL Editor** дээр `sql/books.sql` файлын агуулгыг ажиллуулна. `books` хүснэгт үүсч, 4 жишээ ном орно.
2. `.env.example`-ийг `.env` нэрээр хуулж, `DATABASE_URL`-д Neon-ийн connection string-ийг оруулна.
3. `.env` нь `.gitignore`, `.dockerignore`-д орсон тул нууц үг Git болон Docker image руу орохгүй.

`books` хүснэгтийн баганууд: `id`, `title`, `author`, `genre`, `published_year`, `pages`, `language`, `isbn`, `available`, `created_at`.

## Ажиллуулах

```bash
git clone https://github.com/Azbayar126/book.git
cd book
```

Локал:

```bash
npm install
node server.js
```

Docker:

```bash
docker build -t books-api:1.2 .
docker run -d -p 3020:3020 --env-file .env --name books books-api:1.2
```

Зогсоох: `docker stop books`, устгах: `docker rm books`

## Веб хуудас

Сервер асаасны дараа хөтөч дээр http://localhost:3020 нээнэ. `public/app.js` нь `/api/books`-оос өгөгдөл татаж картаар харуулна. Нэр, зохиолчоор хайх, төрлөөр шүүх, зөвхөн байгаа номыг харуулах боломжтой. Карт дээр дарахад `/api/books/:id`-аас дэлгэрэнгүйг татаж харуулна.

## Порт

3020. `-p 3020:3020`-ийн зүүн тал нь миний компьютерын порт, баруун тал нь container доторх порт.

## Шалгах

```bash
docker ps
curl http://localhost:3020/api/health
curl http://localhost:3020/api/books
curl http://localhost:3020/api/books/1
```

## Судалсан зүйлс

**Docker**

- Image бол загвар, container бол түүнээс үүсээд ажиллаж байгаа зүйл. Нэг image-ээс олон container асааж болно.
- Dockerfile нь image-ийг яаж бүтээхийг алхам алхмаар заана: суурь image авах, файл хуулах, сан суулгах, эхлүүлэх команд.
- Port mapping хийхгүй бол container доторх апп руу гаднаас хандаж чадахгүй.
- Volume нь container устсан ч өгөгдлийг хадгалж үлдээнэ. Энэ төсөлд өгөгдөл Neon дээр (container-ээс гадна) хадгалагддаг тул volume хэрэглээгүй.
- Нууц үгийг image дотор биш, `--env-file .env`-ээр container асах үед дамжуулна.

**Git**

- Commit бол тухайн үеийн кодын хадгалсан төлөв.
- Branch дээр үндсэн кодоо эвдэхгүйгээр шинэ зүйл нэмнэ. `/api/books/:id`-г `feature/book-by-id` branch дээр хийгээд `main` руу merge хийсэн.
- Remote бол GitHub дээрх хуулбар, `git push`-ээр илгээнэ.
- Git нь компьютер дээр ажилладаг програм, GitHub нь repository-г онлайнаар байршуулдаг сайт.
- `.gitignore`-д `node_modules`, `.env` оруулсан.

## Гарсан асуудал

- 3000 порт завгүй байсан тул 3020 болгосон.
- Dockerfile-ийг `DockerFile` гэж нэрлэснээс build ажиллаагүй, нэрийг нь зассан.


