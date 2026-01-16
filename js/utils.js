function checkAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!currentUser) {
        window.location.href = 'index.html';
        return null;
    }
    return currentUser;
}

function displayCurrentUser() {
    const user = checkAuth();
    if (user) {
        const userElement = document.getElementById('currentUser');
        if (userElement) {
            userElement.textContent = user.username;
        }
    }
}

function getItems() {
    return JSON.parse(localStorage.getItem('items') || '[]');
}

function saveItems(items) {
    localStorage.setItem('items', JSON.stringify(items));
}

function getStockMovements() {
    return JSON.parse(localStorage.getItem('stockMovements') || '[]');
}

function saveStockMovements(movements) {
    localStorage.setItem('stockMovements', JSON.stringify(movements));
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function formatCurrency(amount) {
    return `KES ${parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function generateId() {
    return 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}


document.addEventListener('DOMContentLoaded', function() {
    displayCurrentUser();
});