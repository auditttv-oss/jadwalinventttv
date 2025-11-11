// =================================================================
// KODE LENGKAP UNTUK login.js (Siap Pakai)
// Deskripsi: Menangani semua logika untuk form login, termasuk
//            komunikasi dengan Supabase dan feedback untuk pengguna.
// =================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Pastikan kode ini hanya berjalan setelah seluruh halaman HTML dimuat.

    // --- KONFIGURASI SUPABASE (Sudah diisi sesuai data Anda) ---
    const SUPABASE_URL = 'https://jfanzprbbvazniyqorqk.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmYW56cHJiYnZhem5peXFvcnFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxNDg0NzgsImV4cCI6MjA3NzcyNDQ3OH0.Qhe0qImHX9JjqSrIK_ODD-UiCCB4B1Pn6SVgVQZfm4w';

    // Inisialisasi Supabase Client
    const { createClient } = window.supabase;
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

    // --- REFERENSI ELEMEN DOM ---
    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');
    const loginButton = document.getElementById('login-button');
    const buttonText = loginButton.querySelector('.button-text');
    const buttonLoader = loginButton.querySelector('.button-loader');

    // --- LOGIKA UTAMA ---

    // Jika pengguna sudah login dan tidak sengaja kembali ke halaman ini,
    // langsung arahkan ke halaman utama untuk pengalaman yang lebih baik.
    if (localStorage.getItem('supabase-token')) {
        window.location.href = '/index.html'; // Path sudah benar
    }

    // Tambahkan event listener untuk form submission
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault(); // Mencegah form me-reload halaman

        // 1. Berikan feedback visual bahwa proses sedang berjalan
        buttonText.style.display = 'none';
        buttonLoader.style.display = 'inline-block';
        loginButton.disabled = true;
        errorMessage.textContent = ''; // Hapus pesan error sebelumnya

        // Ambil nilai dari input form
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            // 2. Kirim permintaan login ke Supabase
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            });

            // Jika Supabase mengembalikan error, lemparkan untuk ditangkap blok catch
            if (error) {
                throw error;
            }

            // 3. Jika berhasil, simpan token dan arahkan ke halaman utama
            if (data.session) {
                localStorage.setItem('supabase-token', data.session.access_token);
                window.location.href = '/index.html'; // Path sudah benar
            } else {
                // Skenario jarang terjadi, tetapi baik untuk ditangani
                throw new Error('Sesi tidak ditemukan setelah login berhasil.');
            }

        } catch (error) {
            // 4. Jika terjadi error, tampilkan pesan ke pengguna
            errorMessage.textContent = 'Email atau password yang Anda masukkan salah.';
            console.error('Login error:', error.message);

            // Kembalikan tombol ke keadaan normal agar pengguna bisa mencoba lagi
            buttonText.style.display = 'inline-block';
            buttonLoader.style.display = 'none';
            loginButton.disabled = false;
        }
    });
});