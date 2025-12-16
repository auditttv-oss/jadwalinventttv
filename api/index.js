const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Inisialisasi Supabase (Pastikan Environment Variable diset di Vercel)
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
// Cek koneksi sederhana agar tidak crash jika env belum diset
const supabase = (supabaseUrl && supabaseKey) 
    ? createClient(supabaseUrl, supabaseKey) 
    : null;

// Route Test Dasar
app.get('/api', (req, res) => {
    res.json({ message: "API Aplikasi Jadwal Berjalan!" });
});

// Contoh Endpoint untuk mendapatkan jadwal (Sesuaikan dengan logika asli kamu nanti)
app.get('/api/jadwal', async (req, res) => {
    if (!supabase) return res.status(500).json({ error: "Konfigurasi Server Belum Lengkap" });
    
    // Ganti 'jadwal_table' dengan nama tabel aslimu
    const { data, error } = await supabase.from('jadwal_table').select('*');
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

// Export untuk Vercel Serverless
module.exports = app;

// Jalankan server jika mode development lokal
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}