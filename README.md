# Undangan Digital — Pingkan & Erfan

Live: **https://pingkan-and-erfan.motoni.site** (GitHub Pages, repo `Arsonlucky/pingkan-and-erfan`).
Apex **https://motoni.site** = landing page (repo terpisah `Arsonlucky/motoni`).

## Isi folder
- `index.html` — halaman undangan (semua fitur ada di dalam file ini)
- `assets/` — gambar (`webp`), CSS, JS, musik (`mp3`)
- `404.html` — penangkap URL `/Nama-Tamu` (GitHub Pages tidak punya rewrite)
- `ucapan.php` + `ucapan/ucapan.json` — backend ucapan untuk hosting PHP (opsional)
- `backend/Code.gs` — backend ucapan Google Apps Script untuk GitHub Pages (tanpa PHP)
- `CNAME` — domain custom GitHub Pages (`pingkan-and-erfan.motoni.site`)
- `.nojekyll` — matikan pemrosesan Jekyll

## Nama tamu di URL
- `https://pingkan-and-erfan.motoni.site/?to=Budi%20Santoso`
- `https://pingkan-and-erfan.motoni.site/Budi%20Santoso` (diteruskan otomatis ke `?to=`)
- Alias parameter: `kepada`, `nama`, `guest`, `n`
- Nama tampil di blok **KEPADA** (`.guest-name-value`). Tanpa parameter → tampil "Bapak/Ibu/Saudara/i".
- Untuk link WhatsApp: `https://pingkan-and-erfan.motoni.site/Budi%20Santoso` (spasi → `%20`, hindari tanda `/` di nama).

## Ucapan tamu (tanpa PHP / hosting statis)
Urutan yang dipakai `index.html`:
1. `UCAPAN_API` — URL Web App Google Apps Script (lihat `backend/Code.gs` untuk langkah pasangnya)
2. `ucapan.php` — dipakai otomatis kalau situs di-host di server PHP (Hostinger dll.)
3. `localStorage` — fallback: ucapan hanya tersimpan di perangkat pengirim

Alternatif selain Google Apps Script: Firebase Realtime Database / Firestore (gratis, realtime),
Supabase, atau Cloudflare Workers + KV/D1. Yang paling ringan untuk undangan: Google Apps Script + Google Sheet.

## Update konten
```bash
cd ~/Projects/pingkan-and-erfan
# edit file, lalu:
git add -A && git commit -m "update isi undangan" && git push
```
GitHub Pages otomatis build ulang (±1 menit).
