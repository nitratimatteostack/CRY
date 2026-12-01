<?php
function getDbConnection(): PDO {
    $dsn = "mysql:host=localhost;dbname=market_monitor;charset=utf8mb4";
    $user = "root";
    $pass = "";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ];
    return new PDO($dsn, $user, $pass, $options);
}