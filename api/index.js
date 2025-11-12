// =================================================================
//          KODE FINAL UNTUK api/index.js (Versi Bersih)
// =================================================================

// 1. Impor Library
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const cors = require('cors');

// 2. Konfigurasi Awal
dotenv.config();
const app = express();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// 3. Pasang Middleware
app.use(cors());
app.use(express.json());

// 4. Impor Semua File Route
const scheduleRoutes = require('./routes/scheduleRoutes')(supabase);
const userRoutes = require('./routes/userRoutes')(supabase);
const shiftRoutes = require('./routes/shiftRoutes')(supabase);
const authRoutes = require('./routes/authRoutes')(supabase);
const comedayRoutes = require('./routes/comedayRoutes')(supabase);

// 5. Daftarkan Semua Route TANPA Prefix '/api'
//    Prefix '/api' sudah diatur di file vercel.json.
app.use('/schedules', scheduleRoutes);
app.use('/users', userRoutes);
app.use('/shifts', shiftRoutes);
app.use('/auth', authRoutes);
app.use('/comeday', comedayRoutes);

// 6. Ekspor 'app' untuk Vercel
module.exports = app;