// =================================================================
// KODE LENGKAP FINAL untuk api/index.js (Versi Bersih)
// =================================================================
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(cors());
app.use(express.json());

// Impor semua file route
const scheduleRoutes = require('./routes/scheduleRoutes')(supabase);
const userRoutes = require('./routes/userRoutes')(supabase);
const shiftRoutes = require('./routes/shiftRoutes')(supabase);
const authRoutes = require('./routes/authRoutes')(supabase);
const comedayRoutes = require('./routes/comedayRoutes')(supabase);

// Daftarkan semua route
// Vercel akan menangani prefix /api, jadi di sini kita tidak perlu menuliskannya lagi.
// Namun, untuk konsistensi, kita tetap gunakan app.use agar struktur jelas.
app.use('/schedules', scheduleRoutes);
app.use('/users', userRoutes);
app.use('/shifts', shiftRoutes);
app.use('/auth', authRoutes);
app.use('/comeday', comedayRoutes);

// Mengekspor 'app' agar Vercel dapat menjalankannya
module.exports = app;