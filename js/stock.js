checkAuth();

function populateItemSelects() {
    const items = getItems();
    const addSelect = document.getElementById('addStockItem');
    const reduceSelect = document.getElementById('reduceStockItem');
    
    const options = items.map(item => 
        `<option value="${item.id}">${item.name} (Current: ${item.quantity})</option>`
    ).join('');
    
    addSelect.innerHTML = '<option value="">Choose an item</option>' + options;
    reduceSelect.innerHTML = '<option value="">Choose an item</option>' + options;
}


document.getElementById('addStockItem').addEventListener('change', function() {
    const itemId = this.value;
    if (itemId) {
        const items = getItems();
        const item = items.find(i => i.id === itemId);
        if (item) {
            document.getElementById('addCurrentStock').textContent = `${item.quantity} units`;
        }
    } else {
        document.getElementById('addCurrentStock').textContent = 'Select an item';
    }
});

document.getElementById('reduceStockItem').addEventListener('change', function() {
    const itemId = this.value;
    if (itemId) {
        const items = getItems();
        const item = items.find(i => i.id === itemId);
        if (item) {
            const displayText = `${item.quantity} units`;
            const stockDisplay = document.getElementById('reduceCurrentStock');
            stockDisplay.textContent = displayText;
            
            if (parseInt(item.quantity) < 5) {
                stockDisplay.style.color = '#EF4444';
                stockDisplay.style.fontWeight = '700';
            } else {
                stockDisplay.style.color = '#1E3A8A';
                stockDisplay.style.fontWeight = '600';
            }
        }
    } else {
        document.getElementById('reduceCurrentStock').textContent = 'Select an item';
    }
});


document.getElementById('addStockForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const itemId = document.getElementById('addStockItem').value;
    const quantity = parseInt(document.getElementById('addStockQuantity').value);
    const date = document.getElementById('addStockDate').value;
    
    if (!itemId) {
        alert('Please select an item!');
        return;
    }
    
    const items = getItems();
    const itemIndex = items.findIndex(i => i.id === itemId);
    
    if (itemIndex !== -1) {
        const previousStock = parseInt(items[itemIndex].quantity);
        items[itemIndex].quantity = previousStock + quantity;
        saveItems(items);
        
    
        const movements = getStockMovements();
        movements.push({
            id: generateId(),
            itemId: itemId,
            itemName: items[itemIndex].name,
            action: 'add',
            quantity: quantity,
            previousStock: previousStock,
            newStock: previousStock + quantity,
            date: date,
            timestamp: new Date().toISOString()
        });
        saveStockMovements(movements);
        
        alert('Stock added successfully!');
        this.reset();
        populateItemSelects();
        loadStockMovementLog();
        displayLowStockAlerts();
        document.getElementById('addCurrentStock').textContent = 'Select an item';
    }
});

document.getElementById('reduceStockForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const itemId = document.getElementById('reduceStockItem').value;
    const quantity = parseInt(document.getElementById('reduceStockQuantity').value);
    const date = document.getElementById('reduceStockDate').value;
    
    if (!itemId) {
        alert('Please select an item!');
        return;
    }
    
    const items = getItems();
    const itemIndex = items.findIndex(i => i.id === itemId);
    
    if (itemIndex !== -1) {
        const previousStock = parseInt(items[itemIndex].quantity);
        
        if (quantity > previousStock) {
            alert('Cannot reduce stock by more than current quantity!');
            return;
        }
        
        items[itemIndex].quantity = previousStock - quantity;
        saveItems(items);
    
        const movements = getStockMovements();
        movements.push({
            id: generateId(),
            itemId: itemId,
            itemName: items[itemIndex].name,
            action: 'reduce',
            quantity: quantity,
            previousStock: previousStock,
            newStock: previousStock - quantity,
            date: date,
            timestamp: new Date().toISOString()
        });
        saveStockMovements(movements);
        
        alert('Stock reduced successfully!');
        this.reset();
        populateItemSelects();
        loadStockMovementLog();
        displayLowStockAlerts();
        document.getElementById('reduceCurrentStock').textContent = 'Select an item';
    }
});

function loadStockMovementLog() {
    const movements = getStockMovements();
    const tbody = document.getElementById('stockMovementLog');
    
    if (movements.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No stock movements yet</td></tr>';
        return;
    }
 
    const sortedMovements = movements.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    tbody.innerHTML = sortedMovements.map(movement => `
        <tr>
            <td>${formatDate(movement.date)}</td>
            <td>${movement.itemName}</td>
            <td style="color: ${movement.action === 'add' ? '#10B981' : '#EF4444'}; font-weight: 600;">
                ${movement.action === 'add' ? '📥 Added' : '📤 Reduced'}
            </td>
            <td>${movement.quantity}</td>
            <td>${movement.previousStock}</td>
            <td style="font-weight: 600; color: ${movement.newStock < 5 ? '#F59E0B' : '#10B981'};">
                ${movement.newStock}
            </td>
        </tr>
    `).join('');
}

function displayLowStockAlerts() {
    const items = getItems();
    const lowStockItems = items.filter(item => parseInt(item.quantity) < 5);
    const alertContainer = document.getElementById('lowStockAlerts');
    
    if (lowStockItems.length === 0) {
        alertContainer.innerHTML = '<div class="alert alert-success">All items are sufficiently stocked! ✓</div>';
        return;
    }
    
    alertContainer.innerHTML = lowStockItems.map(item => `
        <div class="low-stock-item">
            <div>
                <strong>${item.name}</strong>
                <span style="display: block; color: #64748B; font-size: 12px; margin-top: 4px;">
                    Category: ${item.category} | Current Stock: ${item.quantity} units
                </span>
            </div>
            <span class="low-stock-badge">LOW STOCK ALERT!</span>
        </div>
    `).join('');
}

document.getElementById('addStockDate').valueAsDate = new Date();
document.getElementById('reduceStockDate').valueAsDate = new Date();

document.addEventListener('DOMContentLoaded', function() {
    populateItemSelects();
    loadStockMovementLog();
    displayLowStockAlerts();
});