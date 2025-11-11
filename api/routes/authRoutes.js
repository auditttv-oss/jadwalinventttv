// =================================================================
// KODE LENGKAP untuk api/routes/authRoutes.js (Versi Perbaikan)
// =================================================================
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

module.exports = function(supabase) {
    // Route untuk mendapatkan data profil lengkap dari user yang sedang login
    router.get('/me', protect(supabase), async (req, res) => {
        try {
            // 'req.user' dilampirkan oleh middleware 'protect'.
            // 'req.user.id' berisi UUID publik dari pengguna yang terotentikasi.
            const userAuthId = req.user.id;
            
            console.log(`Mencari profil untuk auth_uuid: ${userAuthId}`); // Log untuk debugging di Vercel

            // Cari profil di tabel 'users' berdasarkan auth_uuid yang cocok
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('auth_uuid', userAuthId) // Membandingkan UUID dengan UUID
                .single();

            // Jika query Supabase menghasilkan error atau tidak ada data yang ditemukan
            if (error || !data) {
                console.error('Error saat mencari profil:', error); // Log error di Vercel
                return res.status(404).json({ error: 'Profil user tidak ditemukan di database.' });
            }

            // Jika berhasil, kirim data profil lengkap (termasuk full_name, role, dll.)
            res.status(200).json(data);

        } catch (err) {
            console.error('Error internal di route /me:', err); // Log error tak terduga
            res.status(500).json({ error: "Terjadi kesalahan internal di server." });
        }
    });

    return router;
};