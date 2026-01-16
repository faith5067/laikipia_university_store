checkAuth();

function loadItems(searchTerm = '', category = '') {
    const items = getItems();
    const tbody = document.getElementById('itemsTable');
    
   
    let filteredItems = items;
    
    if (searchTerm) {
        filteredItems = filteredItems.filter(item => 
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    if (category) {
        filteredItems = filteredItems.filter(item => item.category === category);
    }
    
    if (filteredItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No items found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredItems.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td style="font-weight: 600; color: ${parseInt(item.quantity) < 5 ? '#F59E0B' : '#10B981'};">
                ${item.quantity}
                ${parseInt(item.quantity) < 5 ? '<span style="color: #EF4444; font-size: 10px; font-weight: 700;"> LOW STOCK!</span>' : ''}
            </td>
            <td>${formatCurrency(item.price)}</td>
            <td>${formatDate(item.dateAdded)}</td>
            <td>
                <button class="action-btn view" onclick="viewItem('${item.id}')">View</button>
                <button class="action-btn edit" onclick="editItem('${item.id}')">Edit</button>
                <button class="action-btn delete" onclick="deleteItem('${item.id}')">Delete</button>
            </td>
        </tr>
    `).join('');
}


function openAddItemModal() {
    document.getElementById('addItemModal').style.display = 'block';
   
    document.getElementById('itemDate').valueAsDate = new Date();
}

function closeAddItemModal() {
    document.getElementById('addItemModal').style.display = 'none';
    document.getElementById('addItemForm').reset();
}

document.getElementById('addItemForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newItem = {
        id: generateId(),
        name: document.getElementById('itemName').value.trim(),
        category: document.getElementById('itemCategory').value,
        quantity: parseInt(document.getElementById('itemQuantity').value),
        price: parseFloat(document.getElementById('itemPrice').value),
        dateAdded: document.getElementById('itemDate').value
    };
    
    const items = getItems();
    items.push(newItem);
    saveItems(items);
    
    closeAddItemModal();
    loadItems();
    alert('Item added successfully!');
});

function viewItem(itemId) {
    const items = getItems();
    const item = items.find(i => i.id === itemId);
    
    if (item) {
        const content = `
            <p><strong>Item Name:</strong> ${item.name}</p>
            <p><strong>Category:</strong> ${item.category}</p>
            <p><strong>Quantity:</strong> ${item.quantity}</p>
            <p><strong>Price per Item:</strong> ${formatCurrency(item.price)}</p>
            <p><strong>Total Value:</strong> ${formatCurrency(item.quantity * item.price)}</p>
            <p><strong>Date Added:</strong> ${formatDate(item.dateAdded)}</p>
            <p><strong>Status:</strong> <span style="color: ${parseInt(item.quantity) < 5 ? '#EF4444' : '#10B981'}; font-weight: 600;">
                ${parseInt(item.quantity) < 5 ? 'LOW STOCK ALERT!' : 'In Stock'}
            </span></p>
        `;
        
        document.getElementById('viewItemContent').innerHTML = content;
        document.getElementById('viewItemModal').style.display = 'block';
    }
}

function closeViewItemModal() {
    document.getElementById('viewItemModal').style.display = 'none';
}

function editItem(itemId) {
    const items = getItems();
    const item = items.find(i => i.id === itemId);
    
    if (item) {
        document.getElementById('editItemId').value = item.id;
        document.getElementById('editItemName').value = item.name;
        document.getElementById('editItemCategory').value = item.category;
        document.getElementById('editItemQuantity').value = item.quantity;
        document.getElementById('editItemPrice').value = item.price;
        
        document.getElementById('editItemModal').style.display = 'block';
    }
}

function closeEditItemModal() {
    document.getElementById('editItemModal').style.display = 'none';
    document.getElementById('editItemForm').reset();
}

document.getElementById('editItemForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const itemId = document.getElementById('editItemId').value;
    const items = getItems();
    const itemIndex = items.findIndex(i => i.id === itemId);
    
    if (itemIndex !== -1) {
        items[itemIndex].name = document.getElementById('editItemName').value.trim();
        items[itemIndex].category = document.getElementById('editItemCategory').value;
        items[itemIndex].quantity = parseInt(document.getElementById('editItemQuantity').value);
        items[itemIndex].price = parseFloat(document.getElementById('editItemPrice').value);
        
        saveItems(items);
        closeEditItemModal();
        loadItems();
        alert('Item updated successfully!');
    }
});

function deleteItem(itemId) {
    if (confirm('Are you sure you want to delete this item?')) {
        const items = getItems();
        const filteredItems = items.filter(i => i.id !== itemId);
        saveItems(filteredItems);
        loadItems();
        alert('Item deleted successfully!');
    }
}

document.getElementById('searchInput').addEventListener('input', function() {
    const searchTerm = this.value;
    const category = document.getElementById('categoryFilter').value;
    loadItems(searchTerm, category);
});

document.getElementById('categoryFilter').addEventListener('change', function() {
    const searchTerm = document.getElementById('searchInput').value;
    const category = this.value;
    loadItems(searchTerm, category);
});

window.onclick = function(event) {
    const addModal = document.getElementById('addItemModal');
    const editModal = document.getElementById('editItemModal');
    const viewModal = document.getElementById('viewItemModal');
    
    if (event.target === addModal) {
        closeAddItemModal();
    }
    if (event.target === editModal) {
        closeEditItemModal();
    }
    if (event.target === viewModal) {
        closeViewItemModal();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    loadItems();
});