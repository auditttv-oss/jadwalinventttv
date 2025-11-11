// =================================================================
// KODE LENGKAP UNTUK script.js (Siap Produksi)
// Terhubung ke: https://jadwalonlinewardrobettv.vercel.app
// =================================================================

document.addEventListener('DOMContentLoaded', async () => {
    // ===================================
    // KONFIGURASI DAN VARIABEL GLOBAL
    // ===================================

    // URL backend Anda di Vercel. SUDAH DIKONFIGURASI DENGAN BENAR.
    const API_BASE_URL = 'https://jadwalonlinewardrobettv.vercel.app/api';
    
    let currentDate = new Date();
    let currentUser = null; // Menyimpan data user yang sedang login
    let appDataCache = null; // Cache untuk data users, shifts

    // Referensi ke elemen-elemen penting di DOM
    const tableHead = document.getElementById('schedule-head');
    const tableBody = document.getElementById('schedule-body');
    const currentWeekDisplay = document.getElementById('current-week-display');
    const loadingDiv = document.getElementById('loading');
    const modal = document.getElementById('edit-modal');
    const modalTitle = document.getElementById('modal-title');
    const shiftSelect = document.getElementById('shift-select');
    const editForm = document.getElementById('edit-form');
    const closeButton = document.querySelector('.close-button');
    const logoutButton = document.getElementById('logout-button');
    const userEmailSpan = document.getElementById('user-email');

    // ===================================
    // FUNGSI OTENTIKASI DAN API HELPER
    // ===================================

    // Helper untuk semua request ke API, otomatis menyertakan token otentikasi
    const fetchWithAuth = async (url, options = {}) => {
        const token = localStorage.getItem('supabase-token');
        if (!token) {
            logout();
            return null;
        }

        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };

        try {
            const response = await fetch(url, { ...options, headers });

            if (response.status === 401 || response.status === 403) {
                // Jika token tidak valid atau akses ditolak, paksa logout
                alert('Sesi Anda telah berakhir atau tidak valid. Silakan login kembali.');
                logout();
                return null;
            }
            if (!response.ok) {
                // Tangani error server lainnya
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Fetch error:', error);
            loadingDiv.innerHTML = `<p style="color:red;">Gagal terhubung ke server. Silakan coba refresh halaman.</p>`;
            return null;
        }
    };

    // Mengambil data user yang sedang login dari backend
    async function fetchCurrentUser() {
        currentUser = await fetchWithAuth(`${API_BASE_URL}/auth/me`);
        if (currentUser && userEmailSpan) {
            userEmailSpan.textContent = currentUser.full_name || 'Pengguna';
        }
    }

    // Fungsi untuk logout
    function logout() {
        localStorage.removeItem('supabase-token');
        window.location.href = '/login.html';
    }

    // ===================================
    // FUNGSI UTAMA UNTUK DATA JADWAL
    // ===================================

    // Mengambil semua data (users, shifts, schedules) dari backend
    async function fetchAllData() {
        if (loadingDiv) loadingDiv.style.display = 'block';
        if (tableBody) tableBody.style.display = 'none';

        const [users, shifts, schedules] = await Promise.all([
            fetchWithAuth(`${API_BASE_URL}/users`),
            fetchWithAuth(`${API_BASE_URL}/shifts`),
            fetchWithAuth(`${API_BASE_URL}/schedules`)
        ]);

        // Jika salah satu request gagal, hentikan proses
        if (!users || !shifts || !schedules) {
            return null;
        }
        
        appDataCache = { users, shifts }; // Simpan ke cache

        if (loadingDiv) loadingDiv.style.display = 'none';
        if (tableBody) tableBody.style.display = '';
        return { users, shifts, schedules };
    }

    // Merender (menggambar) seluruh grid jadwal
    function renderGrid({ users, schedules }) {
        if (!tableHead || !tableBody || !currentWeekDisplay) return;

        tableHead.innerHTML = '';
        tableBody.innerHTML = '';
        
        const weekDates = getWeekDates(currentDate);
        currentWeekDisplay.textContent = `Minggu, ${weekDates[0].toLocaleDateString('id-ID', {day: '2-digit', month: 'short'})} - ${weekDates[6].toLocaleDateString('id-ID', {day: '2-digit', month: 'short', year: 'numeric'})}`;

        const headerRow = document.createElement('tr');
        headerRow.innerHTML = '<th>Nama Staff</th>';
        weekDates.forEach(date => {
            const th = document.createElement('th');
            th.innerHTML = `${date.toLocaleDateString('id-ID', { weekday: 'short' })} <br> ${date.getDate()}`;
            headerRow.appendChild(th);
        });
        tableHead.appendChild(headerRow);
        
        const scheduleMap = {};
        schedules.forEach(s => {
            if (!s.user_id || !s.shift) return;
            const key = `${s.user_id}-${s.date}`;
            scheduleMap[key] = s.shift.shift_code;
        });

        users.forEach(user => {
            const userRow = document.createElement('tr');
            userRow.innerHTML = `<td>${user.full_name}</td>`;

            weekDates.forEach(date => {
                const td = document.createElement('td');
                const dateString = date.toISOString().split('T')[0];
                const key = `${user.id}-${dateString}`;
                
                td.textContent = scheduleMap[key] || '-';
                td.dataset.userId = user.id;
                td.dataset.date = dateString;
                td.dataset.userName = user.full_name;
                userRow.appendChild(td);
            });
            tableBody.appendChild(userRow);
        });
    }

    // Helper untuk mendapatkan 7 hari dalam seminggu (Senin - Minggu)
    function getWeekDates(current) {
        const dates = [];
        const dayOfWeek = current.getDay();
        const diff = current.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
        const monday = new Date(current.setDate(diff));

        for (let i = 0; i < 7; i++) {
            const newDate = new Date(monday);
            newDate.setDate(monday.getDate() + i);
            dates.push(newDate);
        }
        return dates;
    }

    // ===================================
    // LOGIKA MODAL UNTUK EDIT JADWAL
    // ===================================

    function openEditModal(userId, date, userName, allShifts) {
        if (!modal || !modalTitle || !shiftSelect) return;
        modal.style.display = 'block';
        modalTitle.textContent = `Ubah Jadwal: ${userName}`;
        
        document.getElementById('modal-user-id').value = userId;
        document.getElementById('modal-date').value = date;

        shiftSelect.innerHTML = '';
        allShifts.forEach(shift => {
            const option = document.createElement('option');
            option.value = shift.id;
            option.textContent = shift.shift_code;
            shiftSelect.appendChild(option);
        });
    }

    function onTableCellClick(event) {
        const cell = event.target.closest('td');
        if (cell && cell.dataset.userId) {
            const { userId, date, userName } = cell.dataset;
            openEditModal(userId, date, userName, appDataCache.shifts);
        }
    }

    async function handleFormSubmit(event) {
        event.preventDefault();
        const userId = document.getElementById('modal-user-id').value;
        const date = document.getElementById('modal-date').value;
        const shiftId = shiftSelect.value;
        
        const result = await fetchWithAuth(`${API_BASE_URL}/schedules`, {
            method: 'POST',
            body: JSON.stringify({
                user_id: parseInt(userId),
                date: date,
                shift_id: parseInt(shiftId)
            })
        });

        if (result) {
            if (modal) modal.style.display = 'none';
            await initializeApp();
        }
    }
    
    // ===================================
    // INISIALISASI DAN EVENT LISTENERS
    // ===================================
    
    async function initializeApp() {
        await fetchCurrentUser();
        if (!currentUser) return;

        const data = await fetchAllData();
        if (data) {
            renderGrid(data);
        }

        if (currentUser.role === 'admin' || currentUser.role === 'spv') {
            if (tableBody) {
                tableBody.classList.add('admin-view');
                tableBody.addEventListener('click', onTableCellClick);
            }
        } else {
            console.log("Mode 'View Only' untuk staff.");
        }
    }

    // Setup Event listeners
    if (logoutButton) logoutButton.addEventListener('click', logout);
    if (closeButton) closeButton.onclick = () => { if (modal) modal.style.display = 'none'; };
    if (window) window.onclick = (event) => { if (event.target == modal) modal.style.display = 'none'; };
    if (editForm) editForm.addEventListener('submit', handleFormSubmit);

    document.getElementById('prev-week')?.addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() - 7);
        initializeApp();
    });

    document.getElementById('next-week')?.addEventListener('click', () => {
        currentDate.setDate(currentDate.getDate() + 7);
        initializeApp();
    });

    // Jalankan aplikasi!
    initializeApp();
});