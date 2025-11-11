const express = require('express');
const router = express.Router();
const { protect, isAdmin } = require('../middleware/authMiddleware');

module.exports = function(supabase) {
    // GET /api/schedules - Dilindungi, hanya user login yang bisa lihat
    router.get('/', protect(supabase), async (req, res) => {
        try {
            const { data, error } = await supabase.from('schedules').select(`*, user:users(full_name), shift:shifts(shift_code)`);
            if (error) throw error;
            res.status(200).json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    
    // POST /api/schedules - Dilindungi, dan HANYA ADMIN/SPV yang bisa post
    router.post('/', protect(supabase), isAdmin(supabase), async (req, res) => {
        const { user_id, date, shift_id } = req.body;
        try {
            const { data, error } = await supabase.from('schedules').upsert({ user_id, date, shift_id }, { onConflict: 'user_id, date' }).select();
            if (error) throw error;
            res.status(201).json(data);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    });

    return router;
};