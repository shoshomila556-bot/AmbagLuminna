<?php
require "../db.php";

$data = json_decode(file_get_contents("php://input"), true);
$username = $conn->real_escape_string($data['username'] ?? '');
$password = $conn->real_escape_string($data['password'] ?? '');

$sql = "SELECT id, username, full_name, role FROM users WHERE username='$username' AND password='$password' LIMIT 1";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $user = $result->fetch_assoc();
    echo json_encode(["success" => true, "user" => $user]);
} else {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Invalid username or password"]);
}
?>