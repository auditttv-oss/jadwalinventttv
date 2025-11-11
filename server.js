// ===================================
// KODE LENGKAP UNTUK server.js
// ===================================
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const cors = require('cors');

// Muat variabel environment dari file .env
dotenv.config();

// Inisialisasi aplikasi Express
const app = express();
const port = 3001;

// Konfigurasi Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
if (!supabaseUrl || !supabaseKey) {
    console.error("FATAL ERROR: SUPABASE_URL dan SUPABASE_KEY harus ada di file .env");
    process.exit(1); // Hentikan aplikasi jika konfigurasi Supabase tidak ada
}
const supabase = createClient(supabaseUrl, supabaseKey);

// Middleware
app.use(cors());       // Mengizinkan Cross-Origin Resource Sharing
app.use(express.json()); // Mem-parsing body request JSON

// ===================================
// === PENGGUNAAN ROUTES (API) ===
// ===================================

// Impor semua file route yang sudah kita buat
// Kita "mengirim" (inject) client supabase ke dalam setiap file route
const scheduleRoutes = require('./routes/scheduleRoutes')(supabase);
const userRoutes = require('./routes/userRoutes')(supabase);
const shiftRoutes = require('./routes/shiftRoutes')(supabase);
const authRoutes = require('./routes/authRoutes')(supabase);

// Memberitahu Express untuk menggunakan file-file route tersebut untuk path tertentu
app.use('/api/schedules', scheduleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/auth', authRoutes);

// Route dasar untuk mengecek apakah server berjalan
app.get('/', (req, res) => {
    res.send('Server Jadwal API sedang berjalan!');
});


// ===================================
// === Jalankan Server ===
// ===================================
app.listen(port, () => {
  console.log(`Server berhasil berjalan di http://localhost:${port}`);
});