# MyTown

## Cara menjalankan
1. Install Node.js (https://nodejs.org), pilih versi LTS.
2. Buka folder ini di VS Code, lalu buka Terminal (Ctrl+`).
3. Jalankan:
   npm install
   npm start
4. Buka http://localhost:3000, isi nama, lalu MULAI.

Jalankan `npm test` untuk memeriksa sintaks script game dan endpoint halaman utama.

## Bermain bersama teman
- Satu WiFi: teman buka alamat "Satu WiFi" yang tampil di terminal (contoh http://192.168.1.5:3000).
- Beda jaringan (internet):
  - Cara cepat: install ngrok, jalankan `ngrok http 3000`, kirim link https-nya ke teman.
  - Cara tetap: upload folder ini ke Render / Railway / Fly.io (jenis "Web Service Node", start command `npm start`).
- Setiap pemain mengisi nama dan KODE ROOM YANG SAMA.

## Gameplay
- Cari paket uang di kota dan selesaikan misi untuk mendapatkan bonus.
- Ambil pekerjaan kurir di Pusat Kerja dengan menekan E, lalu antar paket ke tujuan.
- Gunakan scroll mouse pada peta untuk memperbesar atau memperkecil tampilan; klik peta untuk menambahkan tujuan.
- Tekan E di bioskop, bianglala, kendaraan, toko, dan titik pekerjaan untuk berinteraksi.

## Struktur
- server.js          -> server + WebSocket (relay posisi pemain)
- public/index.html  -> seluruh game (Three.js dari CDN, butuh internet)
