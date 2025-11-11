// =================================================================
// KODE LENGKAP UNTUK auth.js (Siap Pakai)
// Deskripsi: Script ini berjalan sangat awal untuk melindungi halaman
//            yang memerlukan login.
// =================================================================

(function() {
    // Fungsi ini langsung berjalan (self-invoking) untuk menjaga scope tetap bersih.

    // Menggunakan konstanta untuk nama kunci dan path agar konsisten dan tidak salah ketik.
    const TOKEN_KEY = 'supabase-token'; 
    const LOGIN_PAGE = '/login.html'; // Path sudah benar untuk live-server

    // 1. Ambil token dari Local Storage browser.
    const token = localStorage.getItem(TOKEN_KEY);

    // Dapatkan path halaman saat ini untuk mencegah redirect loop.
    const currentPage = window.location.pathname;

    // 2. Logika Pengecekan
    // Jika tidak ada token (artinya pengguna belum login)...
    if (!token) {
        // ...dan jika halaman saat ini BUKAN halaman login itu sendiri...
        if (currentPage !== LOGIN_PAGE && currentPage !== (LOGIN_PAGE + '/')) {
            // ...maka "tendang" pengguna kembali ke halaman login.
            console.log('Tidak ada token otentikasi. Mengalihkan ke halaman login...');
            window.location.href = LOGIN_PAGE;
        }
    }
})();