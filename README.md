# Mining Value Chain Optimization — Project Capstone ASAH

Monorepo untuk sistem optimasi rantai nilai pertambangan, terdiri dari:

- Backend REST API (Node.js + Express + MySQL)
- Frontend (Vite + vanilla JS) untuk:
  - **Mine Planner**: target produksi, blending plan, AI mining plan
  - **Shipping Planner**: shipping schedule, shipping vessel, AI shipping plan
- Dokumen dan artefak pendukung (database schema, docs, dll.)

## Struktur Proyek

```bash
Capstone-Project-ASAH_Kareem-Team/
├── backend/
│   ├── package.json
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── models/
│       ├── routes/
│       └── index.js
├── database/
│   ├── schema.sql
│   └── schema_Data.sql
├── docs/
│   ├── arsitektur.md
│   └── model_ai.md
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── public/
│   │   └── assets/
│   └── src/
│       ├── main.js
│       ├── pages/
│       │   ├── auth/ (login, register)
│       │   ├── mine-planner/ (home, target production, AI mining plan, dll.)
│       │   └── shipping-planner/ (home, AI plan, schedule, vessel, dll.)
│       ├── style/
│       └── utils/
└── README.md
```

## Prasyarat

- Node.js `>= 18`
- npm (atau yarn/pnpm)
- MySQL Server (untuk database operasional)

---

## Instalasi Backend

Masuk ke folder backend:

```bash
cd backend
npm install
```

Buat file `.env` di folder `backend/` berisi pengaturan koneksi database:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=db_mining_app
JWT_SECRET=ganti_dengan_secret_aman
PORT=3000
```

Jalankan server (development):

```bash
npm run dev
```

Backend akan berjalan di `http://localhost:3000/` (tergantung nilai `PORT`).

---

## Instalasi Frontend

Masuk ke folder frontend:

```bash
cd frontend
npm install
```

Jalankan dev server:

```bash
npm run dev
```

Secara default Vite berjalan di `http://localhost:5173/`.

---

## Menjalankan Aplikasi Lengkap

1. Jalankan backend:
   - `cd backend && npm run dev`
2. Jalankan frontend:
   - `cd frontend && npm run dev`
3. Akses aplikasi melalui browser (`http://localhost:5173/`) dan lanjut ke:
   - Halaman login → pilih role Mine Planner / Shipping Planner
   - Dashboard dan halaman modul sesuai role

---

## Fitur Utama

### Mine Planner

- **Target Production & Blending Plan**

  - Halaman target produksi mingguan dan blending plan.
  - Data diambil dari backend (`weekly_periods`, `blending_plans`, dll.).

- **AI Summary (Mining)**

  - Endpoint: `GET /ai_summary/ai_summary`
  - Ditampilkan di:
    - `mine-planner/target_production/mine_plan/mining_plan.html`
  - Berisi:
    - `situation_summary`
    - `suggested_baseline_target`
    - `current_stockpile_tons`
    - `alerts` (weather, shipping, fleet)
  - Summary di-_trigger_ melalui webhook n8n:
    - `POST https://baticid356.app.n8n.cloud/webhook/summary`
    - Frontend melakukan polling sampai data summary tersimpan di backend.

- **AI Recommendation & Scenario Selection**

  - Endpoint rekomendasi:
    - `GET /ai_recommendation/ai_recommendation`
  - Halaman:
    - `mine-planner/target_production/mine_plan/mining_plan.html`
    - Script: `ai_recommendation.js`
  - Fitur:
    - Tombol **Generate New Recommendation** memicu webhook:
      - `POST /webhook/recommendation`
    - Frontend polling sampai daftar `scenarios` tersedia.
    - User dapat memilih salah satu scenario (card selection).
    - Tombol **Submit Recommendation to AI**:
      - `POST /webhook/selectedcard`
      - Backend menyimpan scenario yang dipilih ke `plan_optimization_log` dan endpoint:
        - `GET /shipping-dashboard/selected-scenario`

- **Status Scenario & Rejection Banner**
  - Endpoint:
    - `GET /shipping-dashboard/optimization-logs`
  - Ditampilkan sebagai tabel "Status Scenario" + banner di Mining AI Plan.
  - Menunjukkan:
    - Riwayat submit / approve / reject scenario.
    - Alasan penolakan terakhir dari Shipping.

### Shipping Planner

- **Shipping Schedule**

  - Halaman: `shipping-planner/shipping_schedule/shipping_schedule.html`
  - Endpoint backend:
    - `GET /shipping-schedule`
    - `POST /shipping-schedule`
    - `PATCH /shipping-schedule/:vessel_code`
    - `DELETE /shipping-schedule/:vessel_code`
  - Fitur:
    - CRUD jadwal kapal (ETA, target load, catatan).
    - Tabel dengan filter dan aksi Edit/Delete.

- **Shipping Vessel Management**

  - Halaman: `shipping-planner/shipping_vessel/shipping_vessel.html`
  - Endpoint backend:
    - `GET /shipping-vessels`
    - `GET /shipping-vessels/:id`
    - `POST /shipping-vessels`
    - `PATCH /shipping-vessels/:id`
    - `DELETE /shipping-vessels/:id`
  - Fitur:
    - Dashboard vessel (card statistik + tabel vessel).
    - Modal detail vessel (progress, port allocation, loading sessions).
    - Aksi:
      - View details
      - Edit vessel
      - Delete vessel
      - Print report

- **Shipping AI Plan**
  - Halaman: `shipping-planner/ai_plan/ship_plan.html`
  - Script: `ship_selected.js`
  - Fitur:
    - Menampilkan AI Summary yang sama dengan Mining (`/ai_summary/ai_summary`).
    - Section **Selected Scenario**:
      - Membaca scenario terpilih dari endpoint:
        - `GET /shipping-dashboard/selected-scenario`
      - Hanya menampilkan scenario jika Mining sudah submit.
    - Tombol **Reject Scenario**:
      - Mengirim `rejection_note` ke webhook:
        - `POST /webhook/recommendation`
      - Backend mencatat penolakan di `plan_optimization_log`.
      - Mining melihat alasan penolakan di halaman Mining AI Plan.
    - Tombol **Approve Scenario**:
      - Mengirim approval ke webhook:
        - `POST /webhook/approval`
      - Status scenario menjadi Completed/Final Approval dan terbaca di Mining.

---

## Alur Kerja Utama (Ringkas)

1. **AI Summary**

   - Mining memicu summary (via tombol di target production / Mining AI Plan).
   - n8n memproses data → menyimpan ke `/ai_summary/ai_summary`.
   - Mining dan Shipping membaca summary yang sama.

2. **AI Recommendation**

   - Mining klik **Generate New Recommendation**.
   - n8n menghasilkan skenario dan menyimpan ke `/ai_recommendation/ai_recommendation`.
   - Mining memilih scenario terbaik di Mining AI Plan.

3. **Submit Scenario ke Shipping**

   - Mining klik **Submit Recommendation to AI**.
   - Scenario yang dipilih disimpan ke `plan_optimization_log` dan endpoint `/shipping-dashboard/selected-scenario`.
   - Shipping melihat scenario ini di halaman Shipping AI Plan (Selected Scenario).

4. **Reject / Approve oleh Shipping**
   - Shipping dapat:
     - **Reject** scenario dengan alasan tertulis → tercatat di `optimization-logs` dan scenario dianggap dihapus.
     - **Approve** scenario → status berubah menjadi Completed / Final Approval.
   - Mining membaca log yang sama dan menampilkan status + alasan penolakan (jika ada).

---

## Database

- `database/schema.sql` berisi skema utama `db_mining_app` (tabel user, role, jadwal, dsb.).
- `database/schema_Data.sql` berisi data contoh untuk pengujian.
- Tabel `plan_optimization_log` digunakan untuk:
  - Menyimpan hasil AI recommendation (scenarios_json).
  - Menyimpan scenario terpilih (`selected_scenario_id`).
  - Mencatat penolakan (`rejection_note`) dan status step.

---

## Fungsi Tiap Folder (Ringkasan)

- `backend/` — API server Express:

  - `src/controllers/` — logika request/response (auth, planner, shipping, AI summary/recommendation).
  - `src/models/` — query ke database (shipping schedule, vessels, dashboard, dll.).
  - `src/routes/` — definisi endpoint publik (auth, planner, shipping-dashboard, shipping-schedule, shipping-vessels, ai\_\*).
  - `src/config/` — konfigurasi database.

- `frontend/` — aplikasi Vite:

  - `src/pages/auth/` — login & register.
  - `src/pages/mine-planner/` — dashboard mine planner, daily reports, target production, AI mining plan.
  - `src/pages/shipping-planner/` — dashboard shipping, AI plan, shipping schedule, shipping vessel.
  - `src/utils/` — helper API, auth, config (BASE_URL).
  - `src/style/` — CSS global dan per-modul.

- `docs/` — dokumentasi tambahan (arsitektur sistem, desain model AI).
- `database/` — skema dan seed data database.

---

## Catatan Arsitektur

- Frontend dirancang mengikuti pola sederhana **MVP (Model–View–Presenter)**:
  - Model: API dan data object.
  - View: file HTML + DOM.
  - Presenter: file JS per halaman (menghubungkan API dengan UI).
- Backend memakai arsitektur berlapis:
  - `routes → controllers → models`.
- Praktik aksesibilitas:
  - Struktur HTML semantik (`<main>`, `<nav>`, `<table>`, dll.).
  - Penggunaan komponen Bootstrap untuk konsistensi UI.

---

## Pengembangan Bersamaan

- Jalankan frontend dan backend di terminal terpisah:
  - Terminal 1: `cd backend && npm run dev`
  - Terminal 2: `cd frontend && npm run dev`
- Disarankan menggunakan `.env` yang berbeda untuk lingkungan lokal vs deployment.

![gambar](https://i.imgur.com/lJw6JPi.jpeg)

## Model AI

https://drive.google.com/file/d/19Qp-LsehyJp1-waneW31fYLNHaTWVG_E/view?usp=sharing
