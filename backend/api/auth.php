<?php
require "../config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

$input = json_decode(file_get_contents("php://input"), true);
$username = $conn->real_escape_string(trim($input["username"] ?? ""));
$password = $conn->real_escape_string(trim($input["password"] ?? ""));

if ($username === "" || $password === "") {
    http_response_code(400);
    echo json_encode(["error" => "Username and password are required."]);
    exit();
}

$sql = "SELECT id, username, display_name, role FROM accounts WHERE username = '$username' AND password = '$password' LIMIT 1";
$result = $conn->query($sql);

if ($result && $result->num_rows === 1) {
    echo json_encode([
        "ok" => true,
        "account" => $result->fetch_assoc()
    ]);
} else {
    http_response_code(401);
    echo json_encode(["ok" => false, "error" => "Invalid test account credentials."]);
}