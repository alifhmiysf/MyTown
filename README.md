# MyTown

## Cara menjalankan
1. Install Node.js (https://nodejs.org), pilih versi LTS.
2. Buka folder ini di VS Code, lalu buka Terminal (Ctrl+`).
3. Jalankan:
   npm install
   npm start
4. Buka http://localhost:3000, isi nama, lalu MULAI.

Jalankan `npm test` untuk menguji join room dan pemulihan presence setelah koneksi terputus.

## Bermain bersama teman
- Satu WiFi: teman buka alamat "Satu WiFi" yang tampil di terminal (contoh http://192.168.1.5:3000).
- Beda jaringan (internet):
  - Cara cepat: install ngrok, jalankan `ngrok http 3000`, kirim link https-nya ke teman.
  - Cara tetap: upload folder ini ke Render / Railway / Fly.io (jenis "Web Service Node", start command `npm start`).
- Setiap pemain mengisi nama dan KODE ROOM YANG SAMA.
- Server mempertahankan presence pemain yang terputus selama 90 detik agar dapat reconnect dengan identitas yang sama. Durasi dapat diubah lewat `ROOM_GRACE_MS` (milidetik).
- Room disimpan di memori satu proses Node.js. Restart server menghapus room aktif; deployment multi-instance memerlukan shared state/sticky routing dan belum didukung oleh konfigurasi ini.

## Gameplay
- Cari paket uang di kota dan selesaikan misi untuk mendapatkan bonus.
- Ambil pekerjaan kurir di Pusat Kerja dengan menekan E, lalu antar paket ke tujuan.
- Gunakan scroll mouse pada peta untuk memperbesar atau memperkecil tampilan; klik peta untuk menambahkan tujuan.
- Tekan E di bioskop, bianglala, kendaraan, toko, dan titik pekerjaan untuk berinteraksi.

## Struktur
- server.js          -> server + WebSocket (relay posisi pemain)
- public/index.html  -> seluruh game (Three.js dari CDN, butuh internet)
