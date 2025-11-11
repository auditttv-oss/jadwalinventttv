// api/index.js
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path'); // Impor path

dotenv.config();
const app = express();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(cors());
app.use(express.json());

// Menggunakan path yang benar relatif terhadap lokasi file ini
const scheduleRoutes = require('./routes/scheduleRoutes')(supabase);
const userRoutes = require('./routes/userRoutes')(supabase);
const shiftRoutes = require('./routes/shiftRoutes')(supabase);
const authRoutes = require('./routes/authRoutes')(supabase);

// Semua API sekarang berada di bawah /api
app.use('/api/schedules', scheduleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/auth', authRoutes);

// Export app untuk Vercel
module.exports = app;