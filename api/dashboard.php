<?php

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, 'Invalid request method');
}

$totalItemsQuery = "SELECT COUNT(*) as count FROM items";
$totalItemsResult = $conn->query($totalItemsQuery);
$totalItems = $totalItemsResult->fetch_assoc()['count'];

$incomingQuery = "SELECT SUM(quantity) as total FROM stock_movements WHERE action = 'add'";
$incomingResult = $conn->query($incomingQuery);
$incomingStock = $incomingResult->fetch_assoc()['total'] ?? 0;

$outgoingQuery = "SELECT SUM(quantity) as total FROM stock_movements WHERE action = 'reduce'";
$outgoingResult = $conn->query($outgoingQuery);
$outgoingStock = $outgoingResult->fetch_assoc()['total'] ?? 0;

$lowStockQuery = "SELECT COUNT(*) as count FROM items WHERE quantity < 5";
$lowStockResult = $conn->query($lowStockQuery);
$lowStock = $lowStockResult->fetch_assoc()['count'];

$lowStockItemsQuery = "SELECT id, name, category, quantity, price FROM items WHERE quantity < 5 ORDER BY quantity ASC";
$lowStockItemsResult = $conn->query($lowStockItemsQuery);
$lowStockItems = [];
while ($row = $lowStockItemsResult->fetch_assoc()) {
    $lowStockItems[] = $row;
}

$recentMovementsQuery = "SELECT * FROM stockmovement ORDER BY created_at DESC LIMIT 10";
$recentMovementsResult = $conn->query($recentMovementsQuery);
$recentMovements = [];
while ($row = $recentMovementsResult->fetch_assoc()) {
    $recentMovements[] = $row;
}

$topItemsQuery = "SELECT id, name, category, quantity FROM items ORDER BY quantity DESC LIMIT 10";
$topItemsResult = $conn->query($topItemsQuery);
$topItems = [];
while ($row = $topItemsResult->fetch_assoc()) {
    $topItems[] = $row;
}

$categoryQuery = "SELECT category, COUNT(*) as count, SUM(quantity) as total_quantity FROM items GROUP BY category";
$categoryResult = $conn->query($categoryQuery);
$categorySummary = [];
while ($row = $categoryResult->fetch_assoc()) {
    $categorySummary[] = $row;
}

$dashboardData = [
    'statistics' => [
        'totalItems' => intval($totalItems),
        'incomingStock' => intval($incomingStock),
        'outgoingStock' => intval($outgoingStock),
        'lowStock' => intval($lowStock)
    ],
    'lowStockItems' => $lowStockItems,
    'recentMovements' => $recentMovements,
    'topItems' => $topItems,
    'categorySummary' => $categorySummary
];

sendResponse(true, 'Dashboard data retrieved successfully', $dashboardData);

$conn->close();
?>