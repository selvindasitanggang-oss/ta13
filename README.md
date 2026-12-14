# SiPustaka REST API (NestJS)

REST API untuk user, buku, dan peminjaman. Menggunakan MySQL, TypeORM, bcrypt, JWT, dan prefix `/api`. Field buku: `title`, `author`, `publisher`, `year`, `stock`; peminjaman: `userId`, `bookId`, `loanDate`, `dueDate`, `status`.

## Persiapan

1. Buat database dan tabel dengan menjalankan `database/schema.sql` di MySQL.
2. Salin `.env.example` menjadi `.env`, lalu isi kredensial MySQL dan `JWT_SECRET`.
3. Jalankan `npm install`, kemudian `npm run start:dev`.
4. API tersedia di `http://localhost:3000/api`; CORS menerima `http://localhost:5173`.

Setelah MySQL dan API siap, hubungkan React SiPustaka dengan base URL tersebut. Jangan aktifkan `DB_SYNC` di production. Jika Observe belum terhubung, jalankan `npx @nestjs/observe link` untuk menulis kredensial ke `.env`.

## Endpoint

| Method | Path | Akses | Fungsi |
|---|---|---|---|
| POST | `/api/auth/register` | Publik | Register `{name,email,password}` |
| POST | `/api/auth/login` | Publik | Login `{email,password}`, mengembalikan `access_token` |
| GET | `/api/auth/me` | Bearer | Profil pengguna |
| POST | `/api/auth/logout` | Bearer | Logout client (hapus token) |
| GET | `/api/books` | Publik | Daftar buku |
| GET | `/api/books/:id` | Publik | Detail buku |
| GET | `/api/books/:id/cover` | Publik | Gambar sampul |
| POST | `/api/books` | Bearer | Tambah buku; multipart sampul bernama `cover` |
| PUT | `/api/books/:id` | Bearer | Ubah buku/sampul |
| DELETE | `/api/books/:id` | Bearer | Hapus buku |
| GET | `/api/loans` | Bearer | Peminjaman milik pengguna |
| POST | `/api/loans` | Bearer | Pinjam `{bookId,loanDate,dueDate}` |
| PATCH | `/api/loans/:id` | Pemilik | Ubah `{status:"Dikembalikan"}` |
| DELETE | `/api/loans/:id` | Pemilik | Hapus peminjaman sendiri |

Semua endpoint terlindungi menerima header `Authorization: Bearer <access_token>`. DTO yang tidak valid mengembalikan HTTP 422 dengan bentuk `{ "message": "Data yang diberikan tidak valid.", "errors": { ... } }`. Duplikasi email dan stok habis menghasilkan 409, token hilang/salah 401, akses peminjaman pengguna lain 403, dan id tidak ditemukan 404. Sampul harus JPG/JPEG/PNG dengan ukuran maksimal 2 MB.

## Checklist Postman dan React

Import `postman/SiPustaka-NestJS.postman_collection.json` di Postman, pastikan API hidup di port 3000, lalu jalankan collection secara berurutan. Pilih file JPG/PNG pada request **Upload sampul** sebelum menjalankannya. Collection membuat pengguna uji dan data buku baru; screenshot hasil tiap request diambil dari tab Postman **Test Results** dan **Body**.

Pemeriksaan otomatis yang sama dapat dijalankan dari terminal dengan `node scripts/api-smoke.mjs` setelah API aktif. Script ini mencakup upload sampul dan status 401, 403, 404, 409, serta 422.

Ambil tangkapan layar request dan response untuk register/login, `me`, CRUD buku, upload dan GET sampul, pinjam, daftar pinjaman, update status, dan hapus. Simpan pula bukti response 401 (tanpa token), 403 (pinjaman user lain), 404 (id tidak ada), 409 (email duplikat atau stok habis), dan 422 (field buku/peminjaman tidak valid). Buka React SiPustaka pada `http://localhost:5173`, gunakan base URL API di atas, lalu tangkap layar alur buku dan peminjaman yang berhasil.
