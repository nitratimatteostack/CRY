<?php
require_once __DIR__ . "/../inc/database.inc.php";

class AssetModel {
    private PDO $db;

    public function __construct() {
        $this->db = getDbConnection();
    }

    public function create(array $data): int {
        $stmt = $this->db->prepare(
            "INSERT INTO assets (symbol, name, asset_class, market, price, change_24h, vol_24h)
             VALUES (:symbol, :name, :asset_class, :market, :price, :change_24h, :vol_24h)"
        );
        $stmt->execute([
            ":symbol" => strtoupper($data["symbol"]),
            ":name" => $data["name"],
            ":asset_class" => strtoupper($data["asset_class"]), // CRYPTO | EQUITY
            ":market" => $data["market"],
            ":price" => $data["price"],
            ":change_24h" => $data["change_24h"] ?? 0.0,
            ":vol_24h" => $data["vol_24h"] ?? "0",
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function read(?string $assetClass = null): array {
        if ($assetClass && in_array(strtoupper($assetClass), ["CRYPTO", "EQUITY"], true)) {
            $stmt = $this->db->prepare("SELECT * FROM assets WHERE asset_class = :asset_class ORDER BY id ASC");
            $stmt->execute([":asset_class" => strtoupper($assetClass)]);
            return $stmt->fetchAll();
        }
        $stmt = $this->db->query("SELECT * FROM assets ORDER BY id ASC");
        return $stmt->fetchAll();
    }

    public function update(int $id, array $data): bool {
        $stmt = $this->db->prepare(
            "UPDATE assets
             SET price = :price, change_24h = :change_24h, vol_24h = :vol_24h
             WHERE id = :id"
        );
        return $stmt->execute([
            ":id" => $id,
            ":price" => $data["price"],
            ":change_24h" => $data["change_24h"],
            ":vol_24h" => $data["vol_24h"],
        ]);
    }

    public function delete(int $id): bool {
        $stmt = $this->db->prepare("DELETE FROM assets WHERE id = :id");
        return $stmt->execute([":id" => $id]);
    }
}