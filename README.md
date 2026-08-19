# 🛡️ XSRF & Session Cookie Extractor

Ekstensi Chrome untuk mengambil **XSRF-TOKEN** dan **pisen_session** dari cookie
situs yang sedang aktif dibuka di tab browser.

## Fitur

- 🔍 Otomatis mendeteksi situs aktif (tab yang sedang dibuka).
- 🍪 Mengekstrak cookie `XSRF-TOKEN` dan `pisen_session`.
- 📋 Tombol salin per-cookie (nilai mentah / raw, sudah di-decode).
- 📦 Tombol "Salin Semua" yang menghasilkan JSON lengkap (host, url, token, session).
- 🎨 UI sederhana & ringkas dalam popup.

## Cara Pasang (Load Unpacked)

1. Buka Chrome dan akses `chrome://extensions`.
2. Aktifkan **Developer mode** (mode pengembang) di pojok kanan atas.
3. Klik **Load unpacked** (Muat ekstensi yang belum dibungkus).
4. Pilih folder `xsrf-cookie-extractor`.
5. Ekstensi muncul di toolbar browser (ikon perisai biru 🛡️).

## Cara Pakai

1. Buka situs target (misal dashboard / halaman yang butuh XSRF & session).
2. Klik ikon ekstensi di toolbar.
3. Popup otomatis menampilkan nilai `XSRF-TOKEN` dan `pisen_session`.
4. Klik **Salin** untuk menyalin masing-masing cookie, atau
   **Salin Semua (JSON)** untuk format gabungan:
   ```json
   {
     "host": "example.com",
     "url": "https://example.com/...",
     "xsrf_token": "...",
     "pisen_session": "..."
   }
   ```

## Persyaratan Izin (Permissions)

- `cookies` — untuk membaca cookie.
- `activeTab` + `tabs` — untuk mengetahui tab/situs yang sedang aktif.
- `clipboardWrite` — untuk tombol salin ke clipboard.
- `<all_urls>` di `host_permissions` — agar bisa membaca cookie dari semua domain.

> ⚠️ **Catatan keamanan:** Cookie berisi kredensial sesi. Jangan bagikan nilai
> yang diekstrak ke pihak lain, dan jangan tempel di halaman yang tidak tepercaya.

## Struktur File

```
xsrf-cookie-extractor/
├── manifest.json   # Konfigurasi ekstensi (MV3)
├── popup.html      # Antarmuka popup
├── popup.js        # Logika membaca cookie & salin
├── gen_icons.py    # Skrip pembuat ikon (opsional)
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```
