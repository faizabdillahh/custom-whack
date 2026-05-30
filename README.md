# Custom Whack! 🎯

> Pukul apa pun yang mengganggumu — tugas, gambar, apa pun!

**Custom Whack!** adalah game *whack-a-mole* kustom bertema retro arcade (Pacman) yang bisa kamu isi sendiri targetnya. Ketik daftar tugasmu atau upload gambar, lalu pukul sepuasnya untuk melampiaskan stres secara instan.

[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/faizabdillahh/custom-whack/releases)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![Accessibility](https://img.shields.io/badge/accessibility-WCAG_2.2_AA-0A7EA4)](./craft/accessibility-baseline.md)


## ✨ Fitur

- **Dua mode target**: teks (tugas, catatan) atau gambar (foto, meme, logo) — kamu yang tentukan
- **Kustomisasi langsung**: tambah/edit daftar target lewat panel bawaan, tanpa perlu sentuh kode
- **Mekanik adil**: nyawa berkurang sekali per target, baik karena telat dipukul maupun salah klik — tidak ada hukuman ganda
- **Desain retro arcade**: font pixel, border putus-putus, palet high-contrast, bayangan 4px solid khas Pacman
- **Responsif & mobile‑first**: grid 3×2 di ponsel, 3×3 di layar lebar; touch target minimal 48px
- **Aksesibel**: dukungan pembaca layar, navigasi keyboard (angka 1–6), penghormatan penuh terhadap `prefers-reduced-motion`
- **Suara 8‑bit**: efek suara pukulan dan luput via Web Audio API (square/sawtooth wave)

## 🛠 Tech Stack

- **HTML** – Living Standard
- **CSS** – Snapshot 2026, dengan custom properties, `linear()` easing, Container Queries opsional
- **JavaScript** – ECMAScript 2026 (ES17), vanilla, tanpa framework
- **Font** – Press Start 2P, Space Mono (Google Fonts)
- **Ikon** – SVG inline dari Lucide (MIT)

## 🧠 Aturan yang Diterapkan


- **Animasi**: maksimal 150 ms untuk konfirmasi, spring fisika, transisi opasitas untuk pengguna *reduced motion*
- **Tipografi**: skala multiplikatif, tracking negatif untuk display, ALL CAPS wajib letter‑spacing ≥0.06em
- **Aksesibilitas**: touch target 48 px (Material 3 floor), fokus yang terlihat, tanpa animasi yang memicu vestibular
- **Hukum UX**: Hick (maks 6 lubang), Fitts (tombol besar), Doherty (<100 ms feedback), Peak‑End (perayaan akhir ronde)
- **Warna**: satu aksen utama `#2A3FE5`, latar hitam, kontras tinggi


## 🚀 Memulai

### Prasyarat

Browser modern (Chrome 113+, Firefox, Safari, Edge). Tidak perlu build tool.

### Instalasi

1. **Clone repositori ini**
   ```bash
   git clone https://github.com/faizabdillahh/custom-whack.git
   cd custom-whack
   ```
2. **Buka `index.html`** langsung di browser, atau gunakan server lokal sederhana:
   ```bash
   npx serve .
   ```

### Cara Bermain

1. Buka panel ⚙️ **Kustomisasi Target** (pojok kanan atas).
2. Pilih mode **Teks** atau **Gambar**:
   - **Teks**: tulis daftar tugas (satu per baris), klik "Perbarui Daftar".
   - **Gambar**: upload satu atau beberapa file gambar.
3. Tekan tombol **MULAI** — target akan muncul dari lubang secara acak.
4. **Klik/tap** target untuk memukulnya (+10 poin). Hati‑hati, jika target menghilang sendiri atau kamu salah klik, nyawa akan berkurang.
5. Bertahan selama 30 detik dengan skor setinggi mungkin!

### Pintasan Keyboard

| Tombol | Aksi            |
|--------|-----------------|
| 1 – 6  | Pukul lubang 1–6 |

## 🧩 Kustomisasi

Semua pengaturan tersimpan di dalam state permainan dan tidak memerlukan penyimpanan eksternal. Setiap kali kamu membuka game, kamu bisa langsung mengganti daftar target atau upload gambar baru.

Untuk mengubah durasi ronde, kecepatan kemunculan, atau jumlah maksimal target, silakan edit konstanta `CONFIG` di `assets/script.js`.

## ♿ Aksesibilitas

- Semua elemen interaktif memiliki label ARIA.
- Status permainan (skor, nyawa, waktu) diumumkan via `aria-live`.
- Pengguna keyboard bisa memukul lubang dengan tombol angka 1–6.
- Jika sistem mengaktifkan **prefers-reduced-motion**, semua animasi gerakan dihilangkan, diganti transisi opasitas.
- Tidak ada kedipan lebih dari 3 kali per detik (WCAG 2.3.1).

## 🤝 Berkontribusi

Kontribusi sangat diterima! Untuk perubahan besar, silakan buka *issue* terlebih dahulu untuk mendiskusikan apa yang ingin kamu ubah.

1. Fork repositori
2. Buat branch fitur (`git checkout -b fitur-keren`)
3. Commit perubahan (`git commit -m 'Tambah fitur keren'`)
4. Push ke branch (`git push origin fitur-keren`)
5. Buat Pull Request


## 📄 Lisensi

Proyek ini dilisensikan di bawah MIT License - lihat [LICENSE](LICENSE) untuk detail.

Font Press Start 2P dan Space Mono dilisensikan di bawah SIL Open Font License.  
Ikon SVG berasal dari Lucide (MIT).

---

**Dibuat dengan 💥 oleh [faizabdillahh](https://github.com/faizabdillahh)**  
*"Kalau stres, pukul aja — secara virtual."*