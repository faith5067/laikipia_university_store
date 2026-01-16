<?php

require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getItems();
        break;
    case 'POST':
        addItem();
        break;
    case 'PUT':
        updateItem();
        break;
    case 'DELETE':
        deleteItem();
        break;
    default:
        sendResponse(false, 'Invalid request method');
}

function getItems() {
    global $conn;
    
    $search = isset($_GET['search']) ? validateInput($_GET['search']) : '';
    $category = isset($_GET['category']) ? validateInput($_GET['category']) : '';
    
    $sql = "SELECT * FROM items WHERE 1=1";
    $params = [];
    $types = '';
    
    if (!empty($search)) {
        $sql .= " AND (name LIKE ? OR category LIKE ?)";
        $searchParam = "%$search%";
        $params[] = $searchParam;
        $params[] = $searchParam;
        $types .= 'ss';
    }
    
    if (!empty($category)) {
        $sql .= " AND category = ?";
        $params[] = $category;
        $types .= 's';
    }
    
    $sql .= " ORDER BY created_at DESC";
    
    if (!empty($params)) {
        $stmt = $conn->prepare($sql);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($sql);
    }
    
    $items = [];
    while ($row = $result->fetch_assoc()) {
        $items[] = $row;
    }
    
    sendResponse(true, 'Items retrieved successfully', $items);
}

function addItem() {
    global $conn;
    
    $data = getPostData();
    
    if (empty($data['id']) || empty($data['name']) || empty($data['category']) || 
        !isset($data['quantity']) || !isset($data['price']) || empty($data['dateAdded'])) {
        sendResponse(false, 'All fields are required');
    }
    
    $id = validateInput($data['id']);
    $name = validateInput($data['name']);
    $category = validateInput($data['category']);
    $quantity = intval($data['quantity']);
    $price = floatval($data['price']);
    $dateAdded = validateInput($data['dateAdded']);
    
    $stmt = $conn->prepare("INSERT INTO items (id, name, category, quantity, price, date_added) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssids", $id, $name, $category, $quantity, $price, $dateAdded);
    
    if ($stmt->execute()) {
        sendResponse(true, 'Item added successfully', ['id' => $id]);
    } else {
        sendResponse(false, 'Failed to add item: ' . $stmt->error);
    }
}

function updateItem() {
    global $conn;
    
    $data = getPostData();
    
    if (empty($data['id']) || empty($data['name']) || empty($data['category']) || 
        !isset($data['quantity']) || !isset($data['price'])) {
        sendResponse(false, 'All fields are required');
    }
    
    $id = validateInput($data['id']);
    $name = validateInput($data['name']);
    $category = validateInput($data['category']);
    $quantity = intval($data['quantity']);
    $price = floatval($data['price']);
    
    $stmt = $conn->prepare("UPDATE items SET name = ?, category = ?, quantity = ?, price = ? WHERE id = ?");
    $stmt->bind_param("ssids", $name, $category, $quantity, $price, $id);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendResponse(true, 'Item updated successfully');
        } else {
            sendResponse(false, 'Item not found or no changes made');
        }
    } else {
        sendResponse(false, 'Failed to update item: ' . $stmt->error);
    }
}

function deleteItem() {
    global $conn;
    
    $data = getPostData();
    
    if (empty($data['id'])) {
        sendResponse(false, 'Item ID is required');
    }
    
    $id = validateInput($data['id']);
    
    $stmt = $conn->prepare("DELETE FROM items WHERE id = ?");
    $stmt->bind_param("s", $id);
    
    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            sendResponse(true, 'Item deleted successfully');
        } else {
            sendResponse(false, 'Item not found');
        }
    } else {
        sendResponse(false, 'Failed to delete item: ' . $stmt->error);
    }
}

$conn->close();
?>