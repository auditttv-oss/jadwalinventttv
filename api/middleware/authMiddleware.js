// Middleware untuk memverifikasi token dan melindungi route
const protect = (supabase) => async (req, res, next) => {
    let token;
    
    // Cek apakah header Authorization ada dan berformat "Bearer <token>"
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Ambil token dari header
            token = req.headers.authorization.split(' ')[1];

            // Verifikasi token menggunakan Supabase
            const { data: { user }, error } = await supabase.auth.getUser(token);

            if (error || !user) {
                return res.status(401).json({ error: 'Tidak terotentikasi, token gagal' });
            }

            // Lampirkan data user ke object request agar bisa diakses di route selanjutnya
            req.user = user;
            next(); // Lanjutkan ke proses selanjutnya

        } catch (error) {
            res.status(401).json({ error: 'Tidak terotentikasi, token tidak valid' });
        }
    }

    if (!token) {
        res.status(401).json({ error: 'Tidak terotentikasi, tidak ada token' });
    }
};

// Middleware untuk memeriksa peran (role) user
const isAdmin = (supabase) => async (req, res, next) => {
    // Kita butuh mengambil role dari tabel 'users' kita, bukan dari Supabase Auth
    const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', req.user.id) // req.user.id didapat dari middleware 'protect'
        .single();

    if (error || !data) {
        return res.status(403).json({ error: 'Gagal mendapatkan role user.' });
    }

    if (data.role === 'admin' || data.role === 'spv') {
        next(); // Jika admin atau spv, lanjutkan
    } else {
        res.status(403).json({ error: 'Akses ditolak. Anda bukan Admin atau SPV.' });
    }
};

module.exports = { protect, isAdmin };