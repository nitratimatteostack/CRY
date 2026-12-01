<?php
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/../../bl/assetBL.php";

try {
    $bl = new AssetBL();
    $class = $_GET["class"] ?? null;
    $data = $bl->getMarketOverview($class);
    echo json_encode(["ok" => true, "data" => $data]);
} catch (Throwable $e) {
    http_response_code(400);
    echo json_encode(["ok" => false, "error" => $e->getMessage()]);
}