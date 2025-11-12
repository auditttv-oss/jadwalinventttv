// =================================================================
// KODE LENGKAP FINAL DAN BENAR untuk api/index.js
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

// Langsung daftarkan route ke app, tanpa router tambahan
// Vercel akan menangani prefix /api dari vercel.json
app.use('/api/schedules', scheduleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/comeday', comedayRoutes);

// Export 'app' agar Vercel dapat menjalankannya
module.e