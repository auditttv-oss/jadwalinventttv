const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

module.exports = function(supabase) {
    router.get('/', protect(supabase), async (req, res) => {
        const { data, error } = await supabase.from('shifts').select('*');
        if (error) return res.status(500).json({ error: error.message });
        res.status(200).json(data);
    });
    return router;
};