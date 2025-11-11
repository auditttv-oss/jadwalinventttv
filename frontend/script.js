// =================================================================
// KODE LENGKAP UNTUK script.js (Dengan Notifikasi Toastify & Loading Button)
// =================================================================

document.addEventListener('DOMContentLoaded', async () => {
    // ===================================
    // KONFIGURASI DAN VARIABEL GLOBAL
    // ===================================

    const API_BASE_URL = '/api';
    
    let currentDate = new Date();
    let currentUser = null;
    let appDataCache = null;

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

    const fetchWithAuth = async (url, options = {}) => {
        // ... (Fungsi ini tetap sama seperti sebelumnya, tidak ada perubahan)
        const token = localStorage.getItem('supabase-token');
        if (!token) { logout(); return null; }
        const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
        try {
            const response = await fetch(url, { ...options, headers });
            if (response.status === 401 || response.status === 403) {
                alert('Sesi Anda telah berakhir. Silakan login kembali.');
                logout(); return null;
            }
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }
            return response.json();
        } catch (error) {
            console.error('Fetch error:', error);
            if (loadingDiv) loadingDiv.innerHTML = `<p style="color:red;">Gagal terhubung ke server. Error: ${error.message}</p>`;
            return null;
        }
    };

    async function fetchCurrentUser() {
        // ... (Fungsi ini tetap sama, tidak ada perubahan)
        currentUser = await fetchWithAuth(`${API_BASE_URL}/auth/me`);
        if (currentUser && userEmailSpan) {
            userEmailSpan.textContent = currentUser.full_name || 'Pengguna';
        }
    }

    function logout() {
        // ... (Fungsi ini tetap sama, tidak ada perubahan)
        localStorage.removeItem('supabase-token');
        window.location.href = '/login.html';
    }

    // ===================================
    // FUNGSI UTAMA UNTUK DATA JADWAL
    // ===================================

    async function fetchAllData() { /* ... (Fungsi ini tetap sama) ... */
        if (loadingDiv) loadingDiv.style.display = 'block';
        if (tableBody) tableBody.style.display = 'none';

        const [users, shifts, schedules] = await Promise.all([
            fetchWithAuth(`${API_BASE_URL}/users`),
            fetchWithAuth(`${API_BASE_URL}/shifts`),
            fetchWithAuth(`${API_BASE_URL}/schedules`)
        ]);

        if (!users || !shifts || !schedules) return null;
        
        appDataCache = { users, shifts };

        if (loadingDiv) loadingDiv.style.display = 'none';
        if (tableBody) tableBody.style.display = '';
        return { users, shifts, schedules };
    }

    function renderGrid({ users, schedules }) { /* ... (Fungsi ini tetap sama) ... */
        if (!tableHead || !tableBody || !currentWeekDisplay) return;
        tableHead.innerHTML = ''; tableBody.innerHTML = '';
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
                td.dataset.userId = user.id; td.dataset.date = dateString; td.dataset.userName = user.full_name;
                userRow.appendChild(td);
            });
            tableBody.appendChild(userRow);
        });
    }

    function getWeekDates(current) { /* ... (Fungsi ini tetap sama) ... */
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
    // LOGIKA MODAL UNTUK EDIT JADWAL (DENGAN PEMBARUAN)
    // ===================================

    function openEditModal(userId, date, userName, allShifts) { /* ... (Fungsi ini tetap sama) ... */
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

    function onTableCellClick(event) { /* ... (Fungsi ini tetap sama) ... */
        const cell = event.target.closest('td');
        if (cell && cell.dataset.userId) {
            const { userId, date, userName } = cell.dataset;
            openEditModal(userId, date, userName, appDataCache.shifts);
        }
    }

    // --- FUNGSI INI TELAH DIPERBARUI ---
    async function handleFormSubmit(event) {
        event.preventDefault();
        const saveButton = document.getElementById('save-schedule-button');

        // Non-aktifkan tombol dan tunjukkan status loading
        saveButton.disabled = true;
        saveButton.textContent = 'Menyimpan...';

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
        
        // Aktifkan kembali tombol setelah proses selesai
        saveButton.disabled = false;
        saveButton.textContent = 'Simpan Perubahan';

        if (result) {
            if (modal) modal.style.display = 'none';
            
            // Tampilkan notifikasi sukses menggunakan Toastify
            Toastify({
                text: "Jadwal berhasil diperbarui",
                duration: 3000,
                close: true,
                gravity: "top",
                position: "right",
                backgroundColor: "linear-gradient(to right, #00b09b, #96c93d)",
            }).showToast();

            await initializeApp(); // Muat ulang seluruh grid
        } else {
            // Tampilkan notifikasi error menggunakan Toastify
            Toastify({
                text: "Gagal menyimpan jadwal. Anda mungkin tidak memiliki izin.",
                duration: 3000,
                close: true,
                gravity: "top",
                position: "right",
                backgroundColor: "linear-gradient(to right, #e74c3c, #c0392b)",
            }).showToast();
        }
    }
    
    // ===================================
    // INISIALISASI DAN EVENT LISTENERS
    // ===================================
    
    async function initializeApp() { /* ... (Fungsi ini tetap sama) ... */
        await fetchCurrentUser();
        if (!currentUser) return;
        const data = await fetchAllData();
        if (data) renderGrid(data);
        if (currentUser.role === 'admin' || currentUser.role === 'spv') {
            if (tableBody) {
                tableBody.classList.add('admin-view');
                tableBody.removeEventListener('click', onTableCellClick);
                tableBody.addEventListener('click', onTableCellClick);
            }
        } else {
            if (tableBody) {
                tableBody.classList.remove('admin-view');
                tableBody.removeEventListener('click', onTableCellClick);
            }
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

    initializeApp();
});