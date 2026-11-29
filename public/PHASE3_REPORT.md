# MyTown — Phase 3 Report (jujur: sintaks/logika ≠ teruji di browser)

## File
- `index.html` — DIUBAH (5.209 → ±5.900 baris): 7 patch kecil di kode lama + 1 blok `<script>` baru (modul Phase 3: core, util, fog, gems, map) sebelum `</body>`.
- `index2.html` — BARU: Dimensi Neraka (3D, three.js r128 dari cdnjs — sama dengan index.html, tidak ada aset fiktif).
- `phase3_tests/` — skrip uji Node (stub) + sumber modul terpisah.
Taruh `index.html` dan `index2.html` di FOLDER YANG SAMA.

## Patch di kode lama (semua lewat hook `window.__P3*`, aman bila modul gagal)
floorY & carY (tinggi terrain baru) · clampWorld (collision darat/laut baru) · push (kirim radius) · updateShipRider (batas kapal) · ME0/MES (peta -960..1140) · canvas peta besar 720→1100.
update() dan act() dibungkus ulang dari modul (dipanggil lewat nama, sudah dicek).

## Diimplementasikan (kode ada)
- Daratan utara raksasa (±1620×900 unit) tersambung ke pantai utara pulau utama: gunung (maks ±160 m, salju), hutan lebat (±2.400+ pohon instanced, collision), danau (tak bisa dimasuki), padang rumput, gurun berbukit pasir, area berbatu, tebing/jurang (mesa, lembah berpagar punggungan), pantai, desa terpencil. Jalan aspal hanya di kota; jalan tanah, kerikil, jalur setapak, dan area tanpa jalan di wilayah baru.
- Peta/minimap: pantai organik, kontur berbayang, jalan tanah mengikuti medan, bangunan kota bervariasi (bukan kotak identik), jalan kota dipertipis, simbol ⛰️🌲🏞️🏜️✈️⛏️🪖🕳️🔭📡🌫️ dll. Lokasi rahasia baru muncul setelah ditemukan (disimpan localStorage).
- Hidden gems (tiap lokasi punya desain + interaksi E / tap): Bandara Rahasia (runway, lampu berkedip, hanggar, menara, terminal, 4+1 pesawat, parkir, pagar, tangki, windsock), Zona Militer Gurun (barak, tenda, menara jaga, radar, tank/truk + bangkai, area latihan, bekas pertempuran), Tambang (pit berteras + jalur ramp, rel, ekskavator, truk, mesin pengolah, lampu, terowongan → interior bawah tanah berlampu), Bunker (interior), Lab (interior), Gua (interior), Gedung Terbengkalai, Pos Pengamatan Gunung (teleskop), Bangkai Pesawat, Bangkai Kapal, Area Penelitian Misterius. Hadiah uang sekali-ambil.
- Pulau Berkabut (±290 unit lebar, di (-700,560)): hanya via kapal (dermaga + tempat sandar), hutan tinggi, gunung kecil, tebing barat, pantai berbatu, kamp terbengkalai, kuil tua, gua (peta ukir petunjuk), cincin batu + portal TERSEMBUNYI di cekungan berpunggungan (tanpa jalur). Kabut/hujan/gelap bertahap saat mendekat & pulih bertahap saat menjauh (overlay di atas sistem cuaca utama, tidak mengubah state-nya), angin/hujan/drone/dengung portal (WebAudio), tombol aksi masuk portal.
- Dimensi Neraka `index2.html`: terrain 1600×1600, langit merah, kabut merah, 3 gunung berapi (kawah lava + semburan), sungai & danau lava (shader animasi, merusak HP), retakan menyala, tebing/mesa, 12 reruntuhan, ±800 tiang obsidian, abu/bara/asap, 5 Kristal Api (+Rp 1 jt, tersimpan). Naga raksasa prosedural (badan, leher 5 segmen, kepala+tanduk+rahang, ekor 10 segmen, 2 sayap, 4 kaki): patroli, lepas landas, terbang melintas, mendarat, mengaum (suara+getar kamera), semburan api (partikel + damage kerucut), bereaksi/mengejar pemain. Glitch "dunia crash" visual (irisan layar, RGB/hue, scanline, teks error, getar, suara terdistorsi) — murni overlay, loop tidak pernah berhenti. Portal kembali + tombol Keluar. Kontrol sama dengan MyTown (WASD/Shift/Spasi/E/mouse/joystick).
- Transfer: posisi, uang, inventori, telur, waktu, discovery, flags → `localStorage` (+ fallback hash URL). Autosave dari neraka tiap 4 dtk; index.html auto-start & memulihkan uang/inventori/posisi saat kembali.
- Optimasi: terrain 1 mesh, pohon/batu InstancedMesh per chunk dengan spawn/despawn jarak, grup lokasi di-LOD, partikel dibatasi, lampu didaftarkan ulang ke light-budget mobile.

## SUDAH DIUJI (hanya di Node dengan stub, bukan browser)
- Sintaks kedua file (`node --check`) ✔
- Matematika terrain: semua titik lokasi di darat, sambungan pantai utara mulus (tanpa kanal air), jalan semua di darat, lantai pit bisa dipijak, jalur kapal ke dermaga tidak terblokir, titik sandar valid ✔
- Modul Phase 3 dijalankan bersama (stub): 0 error, 38 spot interaksi, 22 POI, hook update/act tidak melempar error, kabut naik 0→1 saat mendekat & kembali 0 saat menjauh ✔
- index2.html di-boot + 3.600 frame disimulasikan: tanpa error; state naga patrol→takeoff→fly→land→roar→chase→fire tercapai; pemain mati→respawn; keluar menulis data kembali & hash ✔

## BELUM DIUJI (butuh kamu buka di browser)
Render WebGL apa pun (tampilan terrain, shader laut/lava/portal, warna, bentuk naga & sayap, FPS desktop/mobile), audio, pointer-lock/joystick, tabrakan nyata dengan pepohonan/bangunan, sandar kapal & turun, seluruh alur portal antar-HTML di browser nyata, persistensi di `file://` (Firefox bisa memisahkan localStorage per file → fallback hash dipakai), pemuatan pertama (±1–2 dtk generate terrain di mobile).

## Bug/risiko diketahui
- Bug yang DITEMUKAN & DIPERBAIKI lewat uji: `-x**2` (SyntaxError), lantai pit di bawah lantai dasar, pit tertutup air laut, jalan menembus pit, `now` tak terdefinisi di hook kabut, `dt` negatif di index2.
- Kota utama tetap grid fisik (tidak dibongkar); peta hanya melunakkannya. Garis pantai pulau utama tetap kotak membulat di dunia fisik.
- Sayap naga & jari memakai geometri sederhana; belum pernah dilihat secara visual — kemungkinan butuh tuning orientasi.
- Interior (bunker/lab/tambang/gua) berupa ruang tertutup di y=250; pemain lain di multiplayer akan melihat posisimu "di langit".
- Pemain bisa memanjat tebing curam (tanpa batas kemiringan, sama seperti gunung lama).
- Tanpa tes browser, jangan anggap fitur "berhasil" sebelum kamu coba.
