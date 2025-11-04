# capstone-A25-CS172
Repository ini adalah wadah pengembangan projek Web Apps berjudul "Skill Radar" yang membantu siswa dalam mengukur skil-skill mereka


### 📊 Flowchart Alur Sistem Skill Radar

Ini adalah alur sistem yang menggambarkan interaksi antara pengguna, aplikasi, dan database.

```mermaid
flowchart TD
    %% Definisikan 3 Lajur Utama
    subgraph Sisi Pengguna (User)
        direction LR
        U_START(Mulai) --> U_OPEN[Buka Web App]
        U_OPEN --> U_LOGIN_PAGE[/Input Kredensial di Halaman Login/]
        U_LOGIN_PAGE --> U_AUTH_DEC{Login Berhasil?}
        U_AUTH_DEC -- Tidak --> U_LOGIN_PAGE
        U_AUTH_DEC -- Ya --> U_DASH[Lihat Dashboard Utama]
        U_DASH --> U_VIEW_RADAR[Melihat Grafik Radar Interaktif & UI Progress]
        U_VIEW_RADAR --> U_FEAT_DEC{Pilih Fitur}
        U_FEAT_DEC -- 1. Lihat Riwayat --> U_HISTORY[Akses Riwayat Keterampilan]
        U_FEAT_DEC -- 2. Lihat Rekomendasi --> U_REC[Lihat Rekomendasi Materi]
        U_FEAT_DEC -- 3. Lihat Feedback --> U_FEEDBACK[Baca Feedback Otomatis]
        U_FEAT_DEC -- 4. Export --> U_EXPORT[Klik Tombol Export PNG]
        
        %% Kumpulan node setelah fitur
        U_HISTORY --> U_POST_FEAT
        U_REC --> U_POST_FEAT
        U_FEEDBACK --> U_POST_FEAT
        U_EXPORT --> U_POST_FEAT
        U_FEAT_DEC -- Selesai Browsing --> U_POST_FEAT[ ]
        
        U_POST_FEAT --> U_LOGOUT[Logout]
        U_LOGOUT --> U_END(Selesai)
    end

    subgraph Sisi Aplikasi (Sistem - FE/BE)
        direction TD
        %% Alur Login
        A_LOGIN_FE[FE: Tampilkan Halaman Login]
        A_LOGIN_FE --> A_SEND_AUTH[FE: Kirim data ke API Auth (Node.js)]
        A_SEND_AUTH --> A_AUTH_BE[BE: Validasi Kredensial]
        
        %% Alur Dashboard
        A_AUTH_BE --> A_DASH_REQ[FE: Request Data Dashboard]
        A_DASH_REQ --> A_GET_DATA_BE[BE: RESTful API ambil data skor & progres]
        A_GET_DATA_BE --> A_RENDER[FE: Render Grafik Radar & UI Progress]
        
        %% Alur Fitur
        A_RENDER --> A_FEAT_API{Merespons Pilihan Fitur}
        A_FEAT_API -- 1. Riwayat --> A_API_HIST[BE: API ambil data history score]
        A_FEAT_API -- 2. Rekomendasi --> A_API_REC[BE: Sistem Rekomendasi proses data kelemahan]
        A_FEAT_API -- 3. Feedback --> A_API_FDBK[BE: Sistem generate feedback otomatis]
        A_FEAT_API -- 4. Export --> A_API_EXPORT[FE: JavaScript konversi canvas/SVG ke PNG]
        
        %% Kumpulan node setelah API
        A_API_HIST --> A_POST_API
        A_API_REC --> A_POST_API
        A_API_FDBK --> A_POST_API
        A_API_EXPORT --> A_POST_API
        A_FEAT_API -- Selesai --> A_POST_API[ ]

        %% Alur Logout
        A_POST_API --> A_LOGOUT[BE: Hapus Sesi/Token]
        A_LOGOUT --> A_END_APP( )
    end

    subgraph Sisi Database (PostgreSQL)
        direction TD
        DB_START[(Database Aktif)]
        
        %% Alur Auth
        DB_START -- Query Auth --> DB_AUTH[Proses Query Autentikasi Data Siswa]
        DB_AUTH -- Hasil Auth --> DB_START
        
        %% Alur Data Dashboard
        DB_START -- Query Data --> DB_GET_SCORES[Ambil Dataset: Nilai, Hasil Tes, Progress]
        DB_GET_SCORES -- Kirim Data --> DB_START
        
        %% Alur Fitur
        DB_START -- Query Riwayat --> DB_GET_HIST[Ambil Riwayat Skor]
        DB_GET_HIST -- Kirim Data --> DB_START

        DB_START -- Query Rekomendasi --> DB_GET_REC[Ambil Link Materi/Modul/Video]
        DB_GET_REC -- Kirim Data --> DB_START
        
        DB_START --- DB_END( )
    end

    %% === Definisi Link Antar Lajur ===
    %% Login
    U_LOGIN_PAGE -- Data Login --> A_SEND_AUTH
    A_AUTH_BE -- Query --> DB_AUTH
    DB_AUTH -- Result --> A_AUTH_BE
    A_AUTH_BE -- Token/Success --> U_AUTH_DEC

    %% Dashboard
    A_DASH_REQ -- Meminta data --> U_DASH
    A_GET_DATA_BE -- Query --> DB_GET_SCORES
    DB_GET_SCORES -- Data JSON --> A_GET_DATA_BE
    A_GET_DATA_BE -- Data Render --> A_RENDER
    
    %% Fitur 1: History
    U_HISTORY -- Klik --> A_API_HIST
    A_API_HIST -- Query --> DB_GET_HIST
    DB_GET_HIST -- Data --> A_API_HIST
    A_API_HIST -- Hasil --> U_HISTORY

    %% Fitur 2: Rekomendasi
    U_REC -- Klik --> A_API_REC
    A_API_REC -- Query --> DB_GET_REC
    DB_GET_REC -- Data --> A_API_REC
    A_API_REC -- Hasil --> U_REC

    %% Fitur 3: Feedback
    U_FEEDBACK -- Klik --> A_API_FDBK
    A_API_FDBK -- Hasil --> U_FEEDBACK

    %% Fitur 4: Export
    U_EXPORT -- Klik --> A_API_EXPORT
    A_API_EXPORT -- File PNG --> U_EXPORT

    %% Logout
    U_LOGOUT -- Klik --> A_LOGOUT
```
