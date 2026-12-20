<?php
require "../db.php";

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $res = $conn->query("SELECT * FROM donations ORDER BY id DESC");
    $rows = [];
    while ($row = $res->fetch_assoc()) {
        $rows[] = $row;
    }
    echo json_encode($rows);
}

elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $drive = $conn->real_escape_string($data['drive_name']);
    $donor = $conn->real_escape_string($data['donor_name']);
    $item  = $conn->real_escape_string($data['item_or_amount']);
    $status = $conn->real_escape_string($data['status'] ?? 'Pending');

    $sql = "INSERT INTO donations (drive_name, donor_name, item_or_amount, status) VALUES ('$drive', '$donor', '$item', '$status')";
    echo json_encode(["success" => $conn->query($sql)]);
}

elseif ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true);
    $id     = (int)$data['id'];
    $drive  = $conn->real_escape_string($data['drive_name']);
    $donor  = $conn->real_escape_string($data['donor_name']);
    $item   = $conn->real_escape_string($data['item_or_amount']);
    $status = $conn->real_escape_string($data['status']);

    $sql = "UPDATE donations SET drive_name='$drive', donor_name='$donor', item_or_amount='$item', status='$status' WHERE id=$id";
    echo json_encode(["success" => $conn->query($sql)]);
}

elseif ($method === 'DELETE') {
    $id = (int)($_GET['id'] ?? 0);
    $sql = "DELETE FROM donations WHERE id=$id";
    echo json_encode(["success" => $conn->query($sql)]);
}
?>