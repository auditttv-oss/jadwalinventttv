const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

module.exports = function(supabase) {
    // Route untuk mendapatkan data user yang sedang login
    router.get('/me', protect(supabase), async (req, res) => {
        // req.user dilampirkan oleh middleware 'protect'
        // Kita butuh info role dari tabel 'users'
        const { data, error } = await supabase
            .from('users')
            .select('*')
            .eq('auth_uuid', req.user.id) // Cocokkan UUID dari Auth dengan tabel users
            .single();

        if (error || !data) {
            return res.status(404).json({ error: 'Profil user tidak ditemukan di database.' });
        }

        // Kirim data user termasuk role
        res.status(200).json(data);
    });
    return router;
};