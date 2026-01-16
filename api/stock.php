<?php

require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getStockMovements();
        break;
    case 'POST':
        addStockMovement();
        break;
    default:
        sendResponse(false, 'Invalid request method');
}

function getStockMovements() {
    global $conn;
    
    $sql = "SELECT * FROM stockmovement ORDER BY created_at DESC";
    $result = $conn->query($sql);
    
    $movements = [];
    while ($row = $result->fetch_assoc()) {
        $movements[] = $row;
    }
    
    sendResponse(true, 'Stock movements retrieved successfully', $movements);
}

function addStockMovement() {
    global $conn;
    
    $data = getPostData();
    
    if (empty($data['id']) || empty($data['itemId']) || empty($data['action']) || 
        !isset($data['quantity']) || empty($data['date'])) {
        sendResponse(false, 'All fields are required');
    }
    
    $id = validateInput($data['id']);
    $itemId = validateInput($data['itemId']);
    $action = validateInput($data['action']);
    $quantity = intval($data['quantity']);
    $date = validateInput($data['date']);
    
    if (!in_array($action, ['add', 'reduce'])) {
        sendResponse(false, 'Invalid action. Must be "add" or "reduce"');
    }
    
    $conn->begin_transaction();
    
    try {
    
        $stmt = $conn->prepare("SELECT name, quantity FROM items WHERE id = ? FOR UPDATE");
        $stmt->bind_param("s", $itemId);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            throw new Exception('Item not found');
        }
        
        $item = $result->fetch_assoc();
        $itemName = $item['name'];
        $previousStock = intval($item['quantity']);
      
        if ($action === 'add') {
            $newStock = $previousStock + $quantity;
        } else {
            if ($quantity > $previousStock) {
                throw new Exception('Cannot reduce stock by more than current quantity');
            }
            $newStock = $previousStock - $quantity;
        }
   
        $stmt = $conn->prepare("UPDATE items SET quantity = ? WHERE id = ?");
        $stmt->bind_param("is", $newStock, $itemId);
        $stmt->execute();
        
        $stmt = $conn->prepare(
            "INSERT INTO stockmovement (id, item_id, item_name, action, quantity, previous_stock, new_stock, date) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->bind_param("ssssiiis", $id, $itemId, $itemName, $action, $quantity, $previousStock, $newStock, $date);
        $stmt->execute();
      
        $conn->commit();
        
        sendResponse(true, 'Stock movement recorded successfully', [
            'previousStock' => $previousStock,
            'newStock' => $newStock
        ]);
        
    } catch (Exception $e) {
        $conn->rollback();
        sendResponse(false, $e->getMessage());
    }
}

$conn->close();
?>