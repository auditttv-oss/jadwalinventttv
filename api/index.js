// =================================================================
// KODE LENGKAP UNTUK api/index.js
// Deskripsi: File ini adalah titik masuk (entrypoint) utama untuk
//            seluruh backend API Anda. Tugasnya adalah menginisialisasi
//            Express, mengatur middleware, dan mendaftarkan semua
//            file route yang ada.
// =================================================================

// 1. Impor semua library yang dibutuhkan
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const cors = require('cors');

// 2. Muat variabel environment dari file .env
dotenv.config();

// 3. Inisialisasi aplikasi Express
const app = express();

// 4. Konfigurasi Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Validasi penting: Hentikan aplikasi jika konfigurasi Supabase tidak ada
if (!supabaseUrl || !supabaseKey) {
    console.error("FATAL ERROR: SUPABASE_URL dan SUPABASE_KEY harus ada di Environment Variables.");
    // Di lingkungan produksi seperti Vercel, ini akan menyebabkan build gagal, yang mana bagus.
    process.exit(1); 
}
const supabase = createClient(supabaseUrl, supabaseKey);

// 5. Middleware
app.use(cors());       // Mengizinkan Cross-Origin Resource Sharing (Penting untuk keamanan)
app.use(express.json()); // Memungkinkan server untuk membaca dan mengirim data dalam format JSON

// ===================================
// === PENDAFTARAN SEMUA ROUTES (API) ===
// ===================================

// Impor semua file route yang sudah kita pisahkan.
// Kita "mengirim" (inject) client supabase ke dalam setiap file route
// agar mereka bisa berinteraksi dengan database.
const scheduleRoutes = require('./routes/scheduleRoutes')(supabase);
const userRoutes = require('./routes/userRoutes')(supabase);
const shiftRoutes = require('./routes/shiftRoutes')(supabase);
const authRoutes = require('./routes/authRoutes')(supabase);
const comedayRoutes = require('./routes/comedayRoutes')(supabase); // <-- Route baru diimpor di sini

// Memberitahu Express untuk menggunakan file-file route tersebut untuk path tertentu.
// Setiap permintaan yang diawali dengan path ini akan diarahkan ke file yang sesuai.
app.use('/api/schedules', scheduleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/comeday', comedayRoutes);     // <-- Route baru didaftarkan di sini

// ===================================
// === Penanganan untuk Vercel ===
// ===================================

// Route dasar untuk mengecek apakah server berjalan saat diakses di root URL-nya.
app.get('/api', (req, res) => {
    res.send('Server Jadwal API sedang berjalan dengan baik!');
});

// Mengekspor 'app' agar Vercel dapat menjalankannya sebagai serverless function.
// Di lingkungan serverless, kita tidak memanggil `app.listen()`.
module.exports = app;