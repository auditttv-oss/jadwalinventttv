// =================================================================
// KODE LENGKAP UNTUK api/routes/comedayRoutes.js
// =================================================================
const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../middleware/authMiddleware');

module.exports = function(supabase) {

    // Endpoint: GET /api/comeday/my-quota
    // Deskripsi: Mengambil sisa kuota comeday untuk pengguna yang sedang login.
    router.get('/my-quota', protect(supabase), async (req, res) => {
        try {
            const { count, error } = await supabase
                .from('comeday_logs')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', req.user.id) // ID user didapat dari middleware 'protect'
                .eq('status', 'available');

            if (error) throw error;
            res.status(200).json({ quota: count || 0 });
        } catch (error) {
            res.status(500).json({ error: "Gagal mengambil kuota comeday: " + error.message });
        }
    });

    // Endpoint: GET /api/comeday/my-requests
    // Deskripsi: Mengambil riwayat permintaan comeday milik pengguna yang sedang login.
    router.get('/my-requests', protect(supabase), async (req, res) => {
        try {
            const { data, error } = await supabase
                .from('comeday_requests')
                .select('*')
                .eq('user_id', req.user.id)
                .order('created_at', { ascending: false }); // Tampilkan yang terbaru di atas

            if (error) throw error;
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json({ error: "Gagal mengambil riwayat permintaan: " + error.message });
        }
    });

    // Endpoint: POST /api/comeday/request
    // Deskripsi: Mengajukan permintaan comeday baru.
    router.post('/request', protect(supabase), async (req, res) => {
        const { requested_date, reason } = req.body;
        const userId = req.user.id;

        // Validasi backend
        if (!requested_date) {
            return res.status(400).json({ error: 'Tanggal harus diisi.' });
        }
        // Logika lain bisa ditambahkan di sini, misal: cek sisa kuota sebelum request

        try {
            const { data, error } = await supabase
                .from('comeday_requests')
                .insert([{ user_id: userId, requested_date, reason }])
                .select();
            
            if (error) throw error;
            res.status(201).json({ message: 'Permintaan berhasil diajukan.', data: data[0] });
        } catch (error) {
            res.status(500).json({ error: "Gagal mengajukan permintaan: " + error.message });
        }
    });

    // --- ENDPOINT KHUSUS ADMIN ---

    // Endpoint: GET /api/comeday/requests
    // Deskripsi: (Admin) Mengambil semua permintaan yang statusnya 'pending'.
    router.get('/requests', protect(supabase), isAdmin(supabase), async (req, res) => {
        try {
            const { data, error } = await supabase
                .from('comeday_requests')
                .select('*, user:users(full_name)') // Ambil juga nama lengkap user
                .eq('status', 'pending')
                .order('created_at', { ascending: true }); // Tampilkan yang terlama di atas

            if (error) throw error;
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json({ error: "Gagal mengambil daftar permintaan: " + error.message });
        }
    });

    // Endpoint: PUT /api/comeday/requests/:id
    // Deskripsi: (Admin) Menyetujui atau menolak permintaan.
    router.put('/requests/:id', protect(supabase), isAdmin(supabase), async (req, res) => {
        const { id } = req.params;
        const { status } = req.body; // status bisa 'approved' or 'rejected'

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: "Status tidak valid." });
        }
        
        try {
            // 1. Update status di tabel 'comeday_requests'
            const { data: requestData, error: requestError } = await supabase
                .from('comeday_requests')
                .update({ status: status })
                .eq('id', id)
                .select()
                .single();

            if (requestError) throw requestError;
            if (!requestData) return res.status(404).json({ error: 'Permintaan tidak ditemukan.' });

            // 2. Jika disetujui, kurangi kuota di 'comeday_logs'
            if (status === 'approved') {
                const { error: logError } = await supabase
                    .from('comeday_logs')
                    .update({
                        status: 'used',
                        date_used: requestData.requested_date
                    })
                    .eq('user_id', requestData.user_id)
                    .eq('status', 'available')
                    .limit(1); // Hanya update 1 baris kuota yang tersedia

                if (logError) throw new Error("Gagal mengupdate kuota comeday: " + logError.message);
            }

            res.status(200).json({ message: `Permintaan berhasil di-${status}.`, data: requestData });

        } catch (error) {
            res.status(500).json({ error: "Gagal memproses permintaan: " + error.message });
        }
    });

    return router;
};