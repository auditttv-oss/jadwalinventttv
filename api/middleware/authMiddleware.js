// =================================================================
// KODE LENGKAP untuk api/middleware/authMiddleware.js (Versi Perbaikan)
// =================================================================

const protect = (supabase) => async (req, res, next) => {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            const { data: { user }, error } = await supabase.auth.getUser(token);

            if (error || !user) {
                return res.status(401).json({ error: 'Tidak terotentikasi, token gagal atau tidak valid.' });
            }

            // PENTING: Lampirkan seluruh objek 'user' ke request.
            // Objek ini berisi 'id' (UUID), 'email', dll.
            req.user = user; 

            next();

        } catch (error) {
            res.status(401).json({ error: 'Terjadi kesalahan saat otentikasi token.' });
        }
    }

    if (!token) {
        res.status(401).json({ error: 'Tidak terotentikasi, tidak ada token yang diberikan.' });
    }
};

const isAdmin = (supabase) => async (req, res, next) => {
    // Middleware ini sekarang akan menggunakan UUID yang benar dari req.user.id
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('auth_uuid', req.user.id) // req.user.id dari middleware 'protect' adalah UUID
        .single();

    if (error || !data) {
        return res.status(403).json({ error: 'Gagal mendapatkan profil atau role user.' });
    }

    if (data.role === 'admin' || data.role === 'spv') {
        next();
    } else {
        res.status(403).json({ error: 'Akses ditolak. Anda bukan Admin atau SPV.' });
    }
};

module.exports = { protect, isAdmin };