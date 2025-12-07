# capstone-A25-CS172
Repository ini adalah wadah pengembangan projek Web Apps berjudul "SkillRad" team capstone kami.


# SkillRad 
> **Track Your Skills, Shape Your Future.**

![SkillRad Landing Page](front-end/src/img/landing-page-screenshot.png) **

## Tentang SkillRad

**SkillRad** adalah platform web modern yang dirancang untuk membantu pengguna memantau, menganalisis, dan mengembangkan keterampilan profesional mereka secara *real-time*.

Di era digital yang bergerak cepat, melacak perkembangan kompetensi bisa menjadi tantangan. SkillRad hadir sebagai solusi "Personal Learning Dashboard" yang mengintegrasikan pemetaan skill (skill mapping), manajemen jadwal belajar, dan rekomendasi kursus yang dipersonalisasi. Aplikasi ini bertujuan untuk memvisualisasikan kekuatan dan kelemahan pengguna melalui analisis visual yang cerdas.

---

## Fitur Utama

Berdasarkan pengembangan saat ini, SkillRad memiliki fitur-fitur unggulan berikut:

### 1. Dashboard & Visualisasi Skill Interaktif
* **Radar Chart Statistik:** Fitur inti yang menampilkan peta kompetensi pengguna dalam format diagram radar (Spider Chart). Sumbu mencakup: HTML, UI/UX, Database, Version Control, Programming, dan Backend.
* **Role-Based View:** Pengguna dapat melihat statistik berdasarkan peran target (contoh: *Android Developer*).
* **Pengaturan Jadwal Belajar:** Fitur *toggle* intuitif untuk mengatur hari aktif belajar (Senin - Minggu).
* **Rekomendasi Cerdas:** Sistem memberikan saran fokus belajar dan tautan ke kursus relevan (misal: Dicoding) berdasarkan celah *skill* pengguna.
* **Riwayat Perkembangan:** Pengguna dapat melihat riwayat perkembangan skill mereka yang terdiri dari *Teori*, *Submission*, dan *Assessment*.
* **Feedback:** Sistem memberikan saran belajar, kritik, dan pujian berdasarkan celah *skill* pengguna.

### 2. Manajemen Rencana Belajar (Learning Plan)
* **Active Course Tracking:** Menampilkan kelas yang sedang dipelajari dengan indikator progres visual (Progress Bar & Persentase).
* **Status Target:** Menampilkan estimasi tanggal penyelesaian dan status (e.g., *On Track*).
* **Rekomendasi Kelas Berikutnya:** Kartu interaktif yang menyarankan kelas lanjutan (misal: *Belajar Dasar AI* atau *Deep Learning*) lengkap dengan estimasi durasi dan level kesulitan.

### 3. Pelacakan Aktivitas & Progres
* **Statistik Belajar:** Ringkasan total kelas diambil, kelas selesai, kelas berjalan, dan rata-rata nilai.
* **Riwayat Detail:** Daftar lengkap riwayat pembelajaran dengan kolom: Nama Kelas, Progress, Status (Lulus/Belum), Nilai Ujian, Rating Submission, dan Status Sertifikat.
* **Gamifikasi Ringan:** Menampilkan pencapaian dalam bentuk visual untuk *Teori*, *Submission*, dan *Assessment*.

### 4. Manajemen Profil Pengguna dan Form Search
* Kustomisasi profil, termasuk foto, nama, dan preferensi akun.
* Sistem autentikasi yang aman (Login/Register).
* Sistem pencarian course yang ingin diakses/dipelajari (Kolom Pencarian).

---

## Alur Sistem (System Flow)

Sistem SkillRad bekerja dengan arsitektur yang menghubungkan sisi *Client* (User), *Server* (Sistem/Aplikasi), dan *Database*. Berikut adalah penjelasan alur kerja berdasarkan diagram sistem:

![Deskripsi Alternatif Flowchart](front-end/src/img/flowchart.png)

### A. Login & Dashboard
1.  **User** mengakses aplikasi. Sistem menampilkan *Landing Page*.
2.  Saat **User** melakukan Login, sistem memvalidasi kredensial ke **Database**.
3.  Jika valid, sistem mengambil data sesi dan mengarahkan ke *Dashboard*.
4.  *Dashboard* memuat data visualisasi skill dan jadwal secara dinamis.

### B. Pencarian (Search)
1.  **User** mengetik kata kunci.
2.  **Sistem** mengirim permintaan *query* ke **Database**.
3.  Hasil pencarian ditampilkan dalam bentuk *dropdown* atau daftar halaman kursus yang relevan.

### C. Aktivitas & Progres Belajar
1.  Saat halaman dibuka, **Sistem** meminta data aktivitas spesifik pengguna dari **Database**.
2.  Jika data tersedia (User pernah mengambil kursus), sistem menampilkan daftar aktivitas, persentase progres, dan nilai.
3.  Jika tidak, sistem menampilkan pesan *state* kosong ("Belum ada aktivitas").
4.  Sistem juga melakukan kalkulasi statistik (Total kelas, Rata-rata nilai) di sisi server sebelum dikirim ke UI.

### D. Profil Pengguna
1.  **User** dapat mengedit data diri (foto, nama, dll).
2.  **Sistem** menerima input, memperbarui tampilan secara lokal, dan mengirim data pembaruan ke **Database** untuk disimpan secara permanen.

---

## Teknologi yang Digunakan (Tech Stack)

*(Bagian ini disesuaikan dengan teknologi yang Anda gunakan, berikut adalah contoh umum berdasarkan fitur PWA dan Frontend yang terlihat)*

* **Frontend:** HTML5, CSS3 (Custom Properties & Grid/Flexbox), JavaScript (ES6+).
* **Framework/Library:** *Tailwind.css*, *Express.js* dan *Phospor.icons*.
* **Styling:** Modern CSS dengan desain responsif.
* **Charting:** *Chart.js* untuk Radar Chart.
* **Backend:** *Node.js*.
* **Database:** *postgreSQL*.
* **Hosting/Deployment:** *Vercel*.
* **Dataset:** Nilai Akademis, Submission, Assesment, Progress, Course, dan Learning Path user.

---

## Galeri Antarmuka

| Landing Page | Login Page | Register Page |
| :---: | :---: | :---: |
| ![Landing](front-end/src/img/landing.png) | ![Login](front-end/src/img/login.png) | ![Register](front-end/src/img/register.png) |

| Dashboard Statistik | Rencana Belajar | Aktivitas Belajar | Progress Belajar |
| :---: | :---: | :---: | :---: |
| ![Dashboard](front-end/src/img/dashboard.png) | ![Plan](front-end/src/img/plan.png) | ![Activity](front-end/src/img/activity.png) | ![Progress](front-end/src/img/progress.png) |

---

## Cara Menjalankan Project (Installation)

Ikuti langkah-langkah di bawah ini untuk menjalankan SkillRad di mesin lokal Anda:

1.  **Clone Repository**
    ```bash
    git clone [https://github.com/team-capstone-A25-CS172/capstone-A25-CS172.git]([https://github.com/team-capstone-A25-CS172/capstone-A25-CS172.git])
    ```
2.  **Install Dependencies**
    ```bash
    npm install
    ```
3. **Masuk ke Direktori**
    ```bash
    cd back-end
    ```
4.  **Jalankan Server Development**
    ```bash
    node server.js
    ```
5.  Buka browser dan akses `http://localhost:3000`

---

## Lisensi

Project ini dilisensikan di bawah [-](LICENSE).

---

*Dibuat dengan ❤️ oleh Tim SkillRad*




