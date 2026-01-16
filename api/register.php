<?php

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Invalid request method');
}

$data = getPostData();

if (empty($data['username']) || empty($data['email']) || empty($data['password'])) {
    sendResponse(false, 'All fields are required');
}

$username = validateInput($data['username']);
$email = validateInput($data['email']);
$password = validateInput($data['password']);

if (strlen($username) < 3) {
    sendResponse(false, 'Username must be at least 3 characters long');
}

if (strlen($password) < 6) {
    sendResponse(false, 'Password must be at least 6 characters long');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    sendResponse(false, 'Invalid email format');
}

$stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    sendResponse(false, 'Username already exists');
}
$stmt->close();
$stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    sendResponse(false, 'Email already registered');
}
$stmt->close();

$stmt = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
$stmt->bind_param("sss", $username, $email, $password);

if ($stmt->execute()) {
    sendResponse(true, 'Registration successful', [
        'username' => $username,
        'email' => $email
    ]);
} else {
    sendResponse(false, 'Registration failed: ' . $stmt->error);
}

$stmt->close();
$conn->close();
?>