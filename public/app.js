// HTML элементүүдийг id-аар нь олж хувьсагчид хадгална
const grid = document.getElementById('books');
const statusEl = document.getElementById('status');
const searchEl = document.getElementById('search');
const genreEl = document.getElementById('genre');
const dialog = document.getElementById('detail');
const detailBody = document.getElementById('detailBody');

let allBooks = [];   // API-аас ирсэн бүх ном (шүүхэд дахин ашиглана)

// Автомат хавтасны өнгөнүүд (ном бүр id-аасаа хамаарч нэгийг нь авна)
const COVER_COLORS = ['#7a2e1f', '#1f4e79', '#2f5d3a', '#5b3a7a', '#8a6d1f', '#264653', '#6d2848', '#3d405b'];

// cover_url зөвхөн http(s):// эсвэл / -ээр эхэлсэн бол хүлээн авна (бусад төрлийн хаягаас хамгаална)
const safeUrl = (u) => (typeof u === 'string' && /^(https?:\/\/|\/)/.test(u) ? u : null);

// Зураггүй номд нэр, зохиолчоор нь хавтас зурна
function generatedCover(b) {
  const color = COVER_COLORS[b.id % COVER_COLORS.length];
  return `
    <div class="cover generated" style="--cover:${color}">
      <span class="cover-title">${escapeHtml(b.title)}</span>
      <span class="cover-author">${escapeHtml(b.author || '')}</span>
    </div>`;
}

// cover_url байвал зураг, байхгүй бол автомат хавтас
function coverHtml(b) {
  const url = safeUrl(b.cover_url);
  if (!url) return generatedCover(b);
  return `<img class="cover" src="${escapeHtml(url)}" alt="${escapeHtml(b.title)} номын хавтас" loading="lazy" data-id="${b.id}">`;
}

// Хэрэглэгчийн өгөгдлийг HTML руу аюулгүй оруулах: <, > зэргийг код болгон ажиллуулахгүй
const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 1) Бүх номыг API-аас татах
async function loadBooks() {
  try {
    const res = await fetch('/api/books');                  // Express сервер рүү GET хүсэлт
    if (!res.ok) throw new Error(`HTTP ${res.status}`);     // 200 биш бол алдаа гэж үзнэ
    allBooks = await res.json();                            // JSON-ийг JS массив болгоно
    fillGenres();                                           // төрлийн сонголтуудыг бөглөнө
    render();                                               // картуудыг зурна
  } catch (err) {
    statusEl.textContent = `Өгөгдөл ачаалж чадсангүй (${err.message}). Сервер болон өгөгдлийн сан ажиллаж байгаа эсэхийг шалгана уу.`;
    statusEl.classList.add('error');
  }
}

// 2) Номнуудын төрлөөс давхардалгүй жагсаалт гаргаж dropdown-д нэмнэ
function fillGenres() {
  const genres = [...new Set(allBooks.map((b) => b.genre).filter(Boolean))].sort();
  for (const g of genres) {
    const opt = document.createElement('option');
    opt.value = g;
    opt.textContent = g;
    genreEl.appendChild(opt);
  }
}

// 3) Хайлт, шүүлтүүрт таарах номнуудыг картаар харуулна
function render() {
  const q = searchEl.value.trim().toLowerCase();            // хайх үг (жижиг үсгээр)
  const genre = genreEl.value;

  const list = allBooks.filter((b) =>
    (!q || b.title.toLowerCase().includes(q) || (b.author || '').toLowerCase().includes(q)) &&
    (!genre || b.genre === genre)
  );

  statusEl.classList.remove('error');
  statusEl.textContent = `${list.length} / ${allBooks.length} ном`;

  grid.innerHTML = list.map((b) => `
    <button class="card" data-id="${b.id}">
      ${coverHtml(b)}
      <h2>${escapeHtml(b.title)}</h2>
      <p class="author">${escapeHtml(b.author || 'Зохиолч тодорхойгүй')}</p>
      <div class="meta">
        ${b.genre ? `<span class="tag">${escapeHtml(b.genre)}</span>` : ''}
        ${b.published_year ? `<span class="tag">${b.published_year} он</span>` : ''}
      </div>
    </button>`).join('');
}

// 4) Карт дээр дарахад тухайн номыг /api/books/:id-аас татаж дэлгэрэнгүй харуулна
async function showDetail(id) {
  const res = await fetch(`/api/books/${id}`);
  const b = await res.json();
  if (!res.ok) { alert(b.error || 'Алдаа гарлаа'); return; }

  const rows = [
    ['Зохиолч', b.author || '—'],
    ['Төрөл', b.genre || '—'],
    ['Он', b.published_year || '—'],
    ['Хуудас', b.pages || '—'],
    ['Хэл', b.language],
    ['ISBN', b.isbn || '—'],
    ['Төлөв', b.available ? '✓ Номын санд байгаа' : '✗ Олгогдсон'],
    ['Нэмэгдсэн', b.created_at.slice(0, 10)],                // '2026-12-17T08:13...' -> '2026-12-17'
  ];
  detailBody.innerHTML = `
    <div class="detail-cover">${coverHtml(b)}</div>
    <h2>${escapeHtml(b.title)}</h2>
    <table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${escapeHtml(v)}</td></tr>`).join('')}</table>`;
  dialog.showModal();                                        // цонхыг нээнэ
}

// Үйл явдал холбох: бичих, сонгох, дарах бүрт дахин шүүнэ
searchEl.addEventListener('input', render);
genreEl.addEventListener('change', render);
grid.addEventListener('click', (e) => {
  const card = e.target.closest('.card');                    // дарсан газраас хамгийн ойр картыг олно
  if (card) showDetail(card.dataset.id);
});

// Зургийн хаяг буруу эсвэл зураг устсан бол автомат хавтсаар солино.
// 'error' үйл явдал дээш дамждаггүй тул capture (true) горимоор барина.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img.tagName !== 'IMG' || !img.classList.contains('cover')) return;
  const book = allBooks.find((x) => String(x.id) === img.dataset.id);
  if (book) img.outerHTML = generatedCover(book);
}, true);

loadBooks();   // хуудас нээгдмэгц ажиллана
