<?php

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Invalid request method');
}

$data = getPostData();

if (empty($data['username']) || empty($data['password'])) {
    sendResponse(false, 'Username and password are required');
}

$username = validateInput($data['username']);
$password = validateInput($data['password']);

$stmt = $conn->prepare("SELECT id, username, email FROM users WHERE username = ? AND password = ?");
$stmt->bind_param("ss", $username, $password);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $user = $result->fetch_assoc();
    sendResponse(true, 'Login successful', [
        'username' => $user['username'],
        'email' => $user['email']
    ]);
} else {
    sendResponse(false, 'Invalid username or password');
}

$stmt->close();
$conn->close();
?>