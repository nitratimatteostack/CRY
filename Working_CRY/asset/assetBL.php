<?php
require_once __DIR__ . "/../models/asset.php";

class AssetBL {
    private AssetModel $model;

    public function __construct() {
        $this->model = new AssetModel();
    }

    public function getMarketOverview(?string $assetClass = null): array {
        $rows = $this->model->read($assetClass);
        $enriched = array_map(function ($row) {
            $row["session_type"] = ($row["asset_class"] === "CRYPTO") ? "24/7 Continuous" : "Exchange Session";
            $row["trend"] = ((float)$row["change_24h"] >= 0) ? "UP" : "DOWN";
            return $row;
        }, $rows);
        return $enriched;
    }

    public function registerAsset(array $input): array {
        if (empty($input["symbol"]) || empty($input["name"]) || !isset($input["price"])) {
            throw new InvalidArgumentException("Missing required asset fields (symbol, name, price).");
        }
        if ((float)$input["price"] <= 0) {
            throw new InvalidArgumentException("Price must be greater than zero.");
        }
        $id = $this->model->create($input);
        return ["id" => $id, "status" => "created"];
    }

    public function updateTick(int $id, array $input): bool {
        if ($id <= 0 || !isset($input["price"])) {
            throw new InvalidArgumentException("Valid asset id and price are required.");
        }
        return $this->model->update($id, $input);
    }

    public function removeAsset(int $id): bool {
        if ($id <= 0) {
            throw new InvalidArgumentException("Invalid asset id.");
        }
        return $this->model->delete($id);
    }
}