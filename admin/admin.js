const ADMIN_PASSWORD = 'nichols2024';
let submissions = [];
let currentDetailId = null;

document.addEventListener('DOMContentLoaded', function() {
    const loginScreen = document.getElementById('loginScreen');
    const dashboard = document.getElementById('dashboard');
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const refreshBtn = document.getElementById('refreshBtn');
    const adminPassword = document.getElementById('adminPassword');
    const loginError = document.getElementById('loginError');

    // Check session
    if (sessionStorage.getItem('jn_admin_logged_in') === 'true') {
        showDashboard();
    }

    loginBtn.addEventListener('click', function() {
        if (adminPassword.value === ADMIN_PASSWORD) {
            sessionStorage.setItem('jn_admin_logged_in', 'true');
            showDashboard();
        } else {
            loginError.classList.add('show');
            adminPassword.value = '';
            adminPassword.focus();
        }
    });

    adminPassword.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') loginBtn.click();
    });

    logoutBtn.addEventListener('click', function() {
        sessionStorage.removeItem('jn_admin_logged_in');
        location.reload();
    });

    refreshBtn.addEventListener('click', loadSubmissions);

    function showDashboard() {
        loginScreen.style.display = 'none';
        dashboard.style.display = 'flex';
        loadSubmissions();
    }

    async function loadSubmissions() {
        const tbody = document.getElementById('submissionsBody');
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>';
        try {
            const res = await fetch('/api/submissions');
            const data = await res.json();
            if (data.success) {
                submissions = data.submissions;
                renderSubmissions();
                updateStats();
            } else {
                tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Failed to load submissions</td></tr>';
            }
        } catch (err) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">Server error. Is the backend running?</td></tr>';
        }
    }

    function updateStats() {
        const total = submissions.length;
        const pending = submissions.filter(s => s.status === 'Pending Verification').length;
        const approved = submissions.filter(s => s.status === 'Approved').length;
        const rejected = submissions.filter(s => s.status === 'Rejected').length;
        document.getElementById('statTotal').textContent = total;
        document.getElementById('statPending').textContent = pending;
        document.getElementById('statApproved').textContent = approved;
        document.getElementById('statRejected').textContent = rejected;
    }

    function renderSubmissions() {
        const tbody = document.getElementById('submissionsBody');
        if (submissions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No submissions yet</td></tr>';
            return;
        }
        tbody.innerHTML = submissions.slice().reverse().map(s => `
            <tr>
                <td><code>${s.id}</code></td>
                <td>${s.memberName || 'N/A'}</td>
                <td><span style="color:var(--color-gold);font-weight:600;">${s.tier}</span></td>
                <td>${s.cardType}</td>
                <td><span class="status-badge status-${s.status.toLowerCase().replace(' ', '-')}">${s.status}</span></td>
                <td>${new Date(s.timestamp).toLocaleDateString()}</td>
                <td>
                    <button class="action-btn" onclick="openDetail('${s.id}')" title="View"><i class="fas fa-eye"></i></button>
                    <button class="action-btn delete" onclick="deleteSubmission('${s.id}')" title="Delete"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `).join('');
    }

    window.openDetail = function(id) {
        const s = submissions.find(x => x.id === id);
        if (!s) return;
        currentDetailId = id;
        document.getElementById('detailId').textContent = s.id;
        document.getElementById('detailName').textContent = s.memberName || 'N/A';
        document.getElementById('detailEmail').textContent = s.email;
        document.getElementById('detailTier').textContent = s.tier;
        document.getElementById('detailPrice').textContent = '$' + s.price + '/year';
        document.getElementById('detailCardType').textContent = s.cardType;
        document.getElementById('detailStatus').innerHTML = `<span class="status-badge status-${s.status.toLowerCase().replace(' ', '-')}">${s.status}</span>`;
        document.getElementById('detailDate').textContent = new Date(s.timestamp).toLocaleString();
        document.getElementById('detailFront').src = s.frontImage;
        document.getElementById('detailBack').src = s.backImage;

        const approveBtn = document.getElementById('approveBtn');
        const rejectBtn = document.getElementById('rejectBtn');
        approveBtn.onclick = () => updateStatus(id, 'Approved');
        rejectBtn.onclick = () => updateStatus(id, 'Rejected');
        document.getElementById('deleteBtn').onclick = () => { deleteSubmission(id); closeDetailModal(); };

        document.getElementById('detailModal').classList.add('active');
    };

    window.closeDetailModal = function() {
        document.getElementById('detailModal').classList.remove('active');
        currentDetailId = null;
    };

    async function updateStatus(id, status) {
        try {
            const res = await fetch(`/api/submissions/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            const data = await res.json();
            if (data.success) {
                const s = submissions.find(x => x.id === id);
                if (s) s.status = status;
                renderSubmissions();
                updateStats();
                if (currentDetailId === id) {
                    document.getElementById('detailStatus').innerHTML = `<span class="status-badge status-${status.toLowerCase()}">${status}</span>`;
                }
            }
        } catch (err) {
            alert('Update failed');
        }
    }

    window.deleteSubmission = async function(id) {
        if (!confirm('Are you sure you want to delete this submission?')) return;
        try {
            const res = await fetch(`/api/submissions/${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                submissions = submissions.filter(s => s.id !== id);
                renderSubmissions();
                updateStats();
            }
        } catch (err) {
            alert('Delete failed');
        }
    };

    document.getElementById('detailModal').addEventListener('click', function(e) {
        if (e.target === this) closeDetailModal();
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeDetailModal();
    });
});
