const DB_KEYS = {
    USERS: 'aura_users_v1',
    COURTS: 'aura_courts_v1',
    EQUIPMENT: 'aura_equipment_v1',
    BOOKINGS: 'aura_bookings_v1',
    DRAFT_BOOKING: 'aura_draft_booking_v1',
    CURRENT_USER: 'aura_current_user_v1'
};

function initDatabase() {
    if (!localStorage.getItem(DB_KEYS.USERS)) {
        saveData(DB_KEYS.USERS, [
            { name: 'Danial Hakim', email: 'danial@gmail.com', phone: '012-3456789', password: '123', role: 'customer' },
            { name: 'Encik Muhamad Hafiz', email: 'admin@auraalam.com', phone: '013-9824410', password: 'admin', role: 'admin' }
        ]);
    }

    if (!localStorage.getItem(DB_KEYS.COURTS)) {
        saveData(DB_KEYS.COURTS, [
            { id: 'Court 1', name: 'Court 1 (Standard Indoor)', rate: 15, status: 'Open' },
            { id: 'Court 2', name: 'Court 2 (Standard Indoor)', rate: 15, status: 'Open' },
            { id: 'Court 3', name: 'Court 3 (Standard Indoor)', rate: 15, status: 'Open' },
            { id: 'Court 4', name: 'Court 4 (Standard Indoor)', rate: 15, status: 'Open' }
        ]);
    }

    if (!localStorage.getItem(DB_KEYS.EQUIPMENT)) {
        saveData(DB_KEYS.EQUIPMENT, [
            { name: 'Yonex Racket Rental', category: 'Rental', price: 5, stock: 12 },
            { name: 'Shuttlecock Tube (3 pcs)', category: 'Purchase', price: 3, stock: 25 },
            { name: 'Overgrip Tape', category: 'Purchase', price: 4, stock: 18 }
        ]);
    }

    if (!localStorage.getItem(DB_KEYS.BOOKINGS)) {
        const today = new Date().toISOString().split('T')[0];
        saveData(DB_KEYS.BOOKINGS, [
            {
                id: 'AA1001',
                customerName: 'Danial Hakim',
                customerEmail: 'danial@gmail.com',
                bookingType: 'Normal Booking',
                court: 'Court 1',
                date: today,
                timeSlot: '08:00 PM - 09:00 PM',
                equipmentSummary: '2x Yonex Racket Rental',
                totalAmount: 25,
                paymentMethod: 'DuitNow QR',
                receiptName: 'duitnow_receipt_1001.jpg',
                status: 'Confirmed'
            }
        ]);
    }
}

function getData(key) {
    return JSON.parse(localStorage.getItem(key) || '[]');
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getCurrentUser() {
    const user = localStorage.getItem(DB_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
}

function logoutUser() {
    localStorage.removeItem(DB_KEYS.CURRENT_USER);
    window.location.href = 'login.html';
}

function requireLogin(requiredRole = null) {
    const user = getCurrentUser();
    if (!user) {
        alert('Please login first to access this page.');
        window.location.href = 'login.html';
        return null;
    }
    if (requiredRole && user.role !== requiredRole) {
        alert('Access denied. You do not have permission to view this page.');
        window.location.href = user.role === 'admin' ? 'admin-dashboard.html' : 'availability.html';
        return null;
    }
    return user;
}

function syncNavbarAuth() {
    const currentUser = getCurrentUser();
    const loginBtn = document.querySelector('.navbar-nav a[href="login.html"]');

    if (currentUser && loginBtn) {
        const parentLi = loginBtn.parentElement;
        const adminBtn = currentUser.role === 'admin'
            ? `<a class="btn btn-warning btn-sm me-2 fw-semibold" href="admin-dashboard.html">Admin</a>`
            : '';
        parentLi.innerHTML = `
            <span class="me-2 small fw-semibold text-dark">Hi, ${currentUser.name}</span>
            ${adminBtn}
            <button type="button" onclick="logoutUser()" class="btn btn-outline-danger btn-sm px-3">Logout</button>
        `;
    }
}

initDatabase();
document.addEventListener('DOMContentLoaded', syncNavbarAuth);
