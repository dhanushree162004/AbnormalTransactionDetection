from __future__ import annotations

import json
from pathlib import Path
from typing import Any


def load_json(path: Path, default: Any):
    if not path.exists():
        return default
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def save_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_suffix(path.suffix + ".tmp")
    with tmp_path.open("w", encoding="utf-8") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)
    tmp_path.replace(path)


def append_numeric_value(path: Path, value: float | int) -> None:
    data = load_json(path, [])
    if not isinstance(data, list):
        raise ValueError(f"Expected a JSON list in {path}")
    data.append(value)
    save_json(path, data)


def load_wallets(path: Path) -> dict[str, list[str]]:
    raw = load_json(path, {})
    if not isinstance(raw, dict):
        raise ValueError(f"Expected an object in {path}")

    wallets: dict[str, list[str]] = {}
    for exchange, addresses in raw.items():
        if isinstance(addresses, str):
            wallets[exchange] = [addresses]
        elif isinstance(addresses, list):
            wallets[exchange] = [str(address).strip() for address in addresses if str(address).strip()]
        else:
            raise ValueError(
                f"Wallet entry for {exchange} must be a string or list of strings"
            )
    return wallets

