<?php
require "../config.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $sql = "SELECT * FROM drives ORDER BY id DESC";
    $res = $conn->query($sql);
    $drives = [];
    while ($row = $res->fetch_assoc()) {
        $row["target_amount"] = (float)$row["target_amount"];
        $row["collected_amount"] = (float)$row["collected_amount"];
        $drives[] = $row;
    }
    echo json_encode($drives);
    exit();
}

$input = json_decode(file_get_contents("php://input"), true);

if ($method === "POST") {
    $title     = $conn->real_escape_string(trim($input["title"] ?? ""));
    $location  = $conn->real_escape_string(trim($input["location"] ?? ""));
    $target    = (float)($input["target_amount"] ?? 0);
    $collected = (float)($input["collected_amount"] ?? 0);
    $status    = $conn->real_escape_string($input["status"] ?? "Active");

    if ($title === "" || $location === "" || $target <= 0) {
        http_response_code(400);
        echo json_encode(["error" => "Please fill out title, location, and a target greater than 0."]);
        exit();
    }

    $sql = "INSERT INTO drives (title, location, target_amount, collected_amount, status)
            VALUES ('$title', '$location', $target, $collected, '$status')";

    if ($conn->query($sql)) {
        echo json_encode(["ok" => true, "id" => $conn->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to create donation drive."]);
    }
    exit();
}

if ($method === "PUT") {
    $id        = (int)($input["id"] ?? 0);
    $title     = $conn->real_escape_string(trim($input["title"] ?? ""));
    $location  = $conn->real_escape_string(trim($input["location"] ?? ""));
    $target    = (float)($input["target_amount"] ?? 0);
    $collected = (float)($input["collected_amount"] ?? 0);
    $status    = $conn->real_escape_string($input["status"] ?? "Active");

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid drive ID."]);
        exit();
    }

    $sql = "UPDATE drives
            SET title='$title', location='$location', target_amount=$target, collected_amount=$collected, status='$status'
            WHERE id=$id";

    if ($conn->query($sql)) {
        echo json_encode(["ok" => true]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to update donation drive."]);
    }
    exit();
}

if ($method === "DELETE") {
    $id = (int)($_GET["id"] ?? 0);
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid drive ID."]);
        exit();
    }

    if ($conn->query("DELETE FROM drives WHERE id=$id")) {
        echo json_encode(["ok" => true]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to delete donation drive."]);
    }
    exit();
}