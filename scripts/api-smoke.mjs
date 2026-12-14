import assert from 'node:assert/strict';

const base = process.env.API_BASE_URL ?? 'http://localhost:3000/api';
const stamp = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
const emailA = `api-a-${stamp}@example.test`;
const emailB = `api-b-${stamp}@example.test`;
const password = 'SipuTest123!';
const results = [];

async function request(name, path, { method = 'GET', token, body, form } = {}, expected) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${base}${path}`, {
    method,
    headers,
    body: form ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : undefined; } catch { data = text; }
  assert.equal(response.status, expected, `${name}: expected ${expected}, got ${response.status}: ${text}`);
  results.push(`${response.status} ${name}`);
  return { response, data };
}

await request('daftar buku publik', '/books', {}, 200);
await request('akses profil tanpa token', '/auth/me', {}, 401);
await request('register pengguna A', '/auth/register', { method: 'POST', body: { name: 'Uji A', email: emailA, password } }, 201);
await request('register email duplikat', '/auth/register', { method: 'POST', body: { name: 'Uji A', email: emailA, password } }, 409);
await request('register pengguna B', '/auth/register', { method: 'POST', body: { name: 'Uji B', email: emailB, password } }, 201);
const { data: loginA } = await request('login pengguna A', '/auth/login', { method: 'POST', body: { email: emailA, password } }, 201);
const { data: loginB } = await request('login pengguna B', '/auth/login', { method: 'POST', body: { email: emailB, password } }, 201);
const tokenA = loginA.access_token;
const tokenB = loginB.access_token;
await request('profil dengan token', '/auth/me', { token: tokenA }, 200);
await request('tambah buku tidak valid', '/books', { method: 'POST', token: tokenA, body: { title: '', author: '', stock: -1 } }, 422);

const { data: book } = await request('tambah buku', '/books', { method: 'POST', token: tokenA, body: { title: 'Buku Pengujian API', author: 'Penulis Uji', publisher: 'Penerbit Uji', year: 2024, stock: 2 } }, 201);
await request('detail buku', `/books/${book.id}`, {}, 200);
await request('buku tidak ditemukan', '/books/999999999', {}, 404);
await request('tambah buku tanpa token', '/books', { method: 'POST', body: { title: 'Ditolak', author: 'Uji', stock: 1 } }, 401);

const form = new FormData();
form.append('title', 'Buku Pengujian API');
form.append('author', 'Penulis Uji');
form.append('publisher', 'Penerbit Uji');
form.append('year', '2024');
form.append('stock', '2');
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p7sAAAAASUVORK5CYII=', 'base64');
form.append('cover', new Blob([png], { type: 'image/png' }), 'cover.png');
await request('ubah buku dan upload sampul', `/books/${book.id}`, { method: 'PUT', token: tokenA, form }, 200);
await request('tampilkan sampul', `/books/${book.id}/cover`, {}, 200);

const { data: loan } = await request('buat peminjaman', '/loans', { method: 'POST', token: tokenA, body: { bookId: book.id, loanDate: '2026-01-01', dueDate: '2026-01-14' } }, 201);
await request('daftar peminjaman sendiri', '/loans', { token: tokenA }, 200);
await request('pengguna lain mengubah peminjaman', `/loans/${loan.id}`, { method: 'PATCH', token: tokenB, body: { status: 'Dikembalikan' } }, 403);
await request('tandai peminjaman dikembalikan', `/loans/${loan.id}`, { method: 'PATCH', token: tokenA, body: { status: 'Dikembalikan' } }, 200);
await request('hapus peminjaman sendiri', `/loans/${loan.id}`, { method: 'DELETE', token: tokenA }, 200);
await request('hapus buku', `/books/${book.id}`, { method: 'DELETE', token: tokenA }, 200);

console.log(`LULUS ${results.length} pemeriksaan:`);
for (const result of results) console.log(`- ${result}`);
