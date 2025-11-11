// =================================================================
// KODE LENGKAP UNTUK comeday.js
// =================================================================
document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = '/api';
    let currentUser = null;

    // --- Referensi DOM ---
    const quotaDisplay = document.getElementById('quota-display');
    const userEmailSpan = document.getElementById('user-email');
    const logoutButton = document.getElementById('logout-button');
    const comedayForm = document.getElementById('comeday-form');
    const dateInput = document.getElementById('comeday-date');
    const reasonInput = document.getElementById('comeday-reason');
    const historyTableBody = document.getElementById('history-table-body');
    const adminSection = document.getElementById('admin-section');
    const adminTableBody = document.getElementById('admin-table-body');
    
    // --- Helper Functions (Sama seperti script.js) ---
    const fetchWithAuth = async (url, options = {}) => { /* ... (Salin fungsi fetchWithAuth dari script.js) ... */ };
    function logout() { /* ... (Salin fungsi logout dari script.js) ... */ };

    // --- Fungsi Spesifik Halaman Comeday ---
    async function fetchCurrentUser() { /* ... (Salin fungsi fetchCurrentUser dari script.js) ... */ };

    function setMinDate() {
        const today = new Date();
        const minDate = new Date(today.setDate(today.getDate() + 3));
        dateInput.min = minDate.toISOString().split('T')[0];
    }

    async function fetchMyData() {
        // Ambil kuota
        const quotaData = await fetchWithAuth(`${API_BASE_URL}/comeday/my-quota`);
        if (quotaData) {
            quotaDisplay.textContent = quotaData.quota;
        }
        // Ambil riwayat
        const historyData = await fetchWithAuth(`${API_BASE_URL}/comeday/my-requests`);
        if (historyData) {
            renderHistoryTable(historyData);
        }
    }

    function renderHistoryTable(requests) {
        historyTableBody.innerHTML = '';
        if (requests.length === 0) {
            historyTableBody.innerHTML = '<tr><td colspan="3">Anda belum pernah mengajukan comeday.</td></tr>';
            return;
        }
        requests.forEach(req => {
            const row = `
                <tr>
                    <td>${new Date(req.created_at).toLocaleDateString('id-ID')}</td>
                    <td>${new Date(req.requested_date).toLocaleDateString('id-ID')}</td>
                    <td><span class="status-${req.status}">${req.status}</span></td>
                </tr>
            `;
            historyTableBody.innerHTML += row;
        });
    }

    async function handleFormSubmit(event) {
        event.preventDefault();
        const requested_date = dateInput.value;
        const reason = reasonInput.value;

        const result = await fetchWithAuth(`${API_BASE_URL}/comeday/request`, {
            method: 'POST',
            body: JSON.stringify({ requested_date, reason })
        });

        if (result) {
            Toastify({ text: "Permintaan berhasil diajukan!", backgroundColor: "linear-gradient(to right, #00b09b, #96c93d)" }).showToast();
            comedayForm.reset();
            fetchMyData(); // Refresh data
        } else {
            Toastify({ text: "Gagal mengajukan permintaan.", backgroundColor: "linear-gradient(to right, #e74c3c, #c0392b)" }).showToast();
        }
    }

    // --- Fungsi Khusus Admin ---
    async function fetchPendingRequests() {
        const requests = await fetchWithAuth(`${API_BASE_URL}/comeday/requests`);
        if (requests) {
            renderAdminTable(requests);
        }
    }

    function renderAdminTable(requests) {
        adminTableBody.innerHTML = '';
        if (requests.length === 0) {
            adminTableBody.innerHTML = '<tr><td colspan="4">Tidak ada permintaan yang tertunda.</td></tr>';
            return;
        }
        requests.forEach(req => {
            const row = `
                <tr>
                    <td>${req.user.full_name}</td>
                    <td>${new Date(req.requested_date).toLocaleDateString('id-ID')}</td>
                    <td>${new Date(req.created_at).toLocaleDateString('id-ID')}</td>
                    <td>
                        <button class="btn-approve" data-id="${req.id}">Setuju</button>
                        <button class="btn-reject" data-id="${req.id}">Tolak</button>
                    </td>
                </tr>
            `;
            adminTableBody.innerHTML += row;
        });
    }
    
    async function handleAdminAction(event) {
        const target = event.target;
        if (!target.matches('.btn-approve') && !target.matches('.btn-reject')) return;
        
        const id = target.dataset.id;
        const status = target.matches('.btn-approve') ? 'approved' : 'rejected';

        const result = await fetchWithAuth(`${API_BASE_URL}/comeday/requests/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });

        if (result) {
            Toastify({ text: `Permintaan berhasil di-${status}.` }).showToast();
            fetchPendingRequests(); // Refresh tabel admin
        } else {
            Toastify({ text: "Gagal memproses permintaan." }).showToast();
        }
    }

    // --- Inisialisasi Aplikasi ---
    async function initializeApp() {
        await fetchCurrentUser();
        if (!currentUser) return;

        setMinDate();
        fetchMyData();

        if (currentUser.role === 'admin' || currentUser.role === 'spv') {
            adminSection.style.display = 'block';
            fetchPendingRequests();
        }
    }

    // --- Event Listeners ---
    logoutButton.addEventListener('click', logout);
    comedayForm.addEventListener('submit', handleFormSubmit);
    adminTableBody.addEventListener('click', handleAdminAction);
    
    // Salin definisi fungsi-fungsi ini dari script.js Anda ke sini
    // (atau buat file helper bersama)
    // fetchWithAuth = ...
    // logout = ...
    // fetchCurrentUser = ...

    initializeApp();
});