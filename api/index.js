// =================================================================
// KODE LENGKAP FINAL untuk api/index.js (Versi Paling Bersih)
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

// --- Buat Router Utama untuk /api ---
const apiRouter = express.Router();

// Impor semua file route
const scheduleRoutes = require('./routes/scheduleRoutes')(supabase);
const userRoutes = require('./routes/userRoutes')(supabase);
const shiftRoutes = require('./routes/shiftRoutes')(supabase);
const authRoutes = require('./routes/authRoutes')(supabase);
const comedayRoutes = require('./routes/comedayRoutes')(supabase);

// Daftarkan semua route ke apiRouter
apiRouter.use('/schedules', scheduleRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/shifts', shiftRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/comeday', comedayRoutes);

// Gunakan apiRouter untuk semua yang diawali dengan /api
// Ini adalah praktik standar Express yang paling baik
app.use('/api', apiRouter);

// Export 'app' agar Vercel dapat menjalankannya
module.exports = app;