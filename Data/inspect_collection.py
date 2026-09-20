from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path
from typing import Any

try:
    from .config import FEATURE_DIR, ROOT_DIR, WALLETS_FILE
    from .json_utils import load_wallets
except ImportError:  # pragma: no cover - direct script execution fallback
    from config import FEATURE_DIR, ROOT_DIR, WALLETS_FILE
    from json_utils import load_wallets


PLOTDATA_SPECS = {
    "plotdata1.json": 10,
    "plotdata2.json": 7,
    "plotdata3.json": 6,
    "plotdata6.json": 3,
}


def _load_json(path: Path) -> Any:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def _format_ts(timestamp_ms: int) -> str:
    from datetime import datetime, timezone

    return datetime.fromtimestamp(timestamp_ms / 1000, tz=timezone.utc).isoformat()


def _count_nonzero(row: list[Any]) -> int:
    count = 0
    for value in row[1:]:
        if isinstance(value, str):
            if value.strip() and value.strip() not in {"0", "0.0", "0(Sent) + 0(Recv)", "0 (Sent) + 0 (Recv)"}:
                count += 1
        elif value not in {0, 0.0, None}:
            count += 1
    return count


def inspect_address(exchange: str, address: str, root: Path) -> dict[str, Any]:
    address_dir = root / exchange / address
    result: dict[str, Any] = {
        "exchange": exchange,
        "address": address,
        "exists": address_dir.exists(),
        "files": {},
    }

    for filename, expected_len in PLOTDATA_SPECS.items():
        path = address_dir / filename
        file_info: dict[str, Any] = {
            "path": str(path),
            "exists": path.exists(),
            "rows": 0,
            "expected_columns": expected_len,
            "all_rows_valid": False,
            "first_timestamp": None,
            "last_timestamp": None,
            "nonzero_rows": 0,
            "zero_rows": 0,
        }

        if path.exists():
            rows = _load_json(path)
            if isinstance(rows, list):
                file_info["rows"] = len(rows)
                valid = True
                timestamps: list[int] = []
                nonzero_rows = 0
                zero_rows = 0
                for row in rows:
                    if not isinstance(row, list) or len(row) != expected_len:
                        valid = False
                        continue
                    timestamps.append(int(row[0]))
                    if _count_nonzero(row) > 0:
                        nonzero_rows += 1
                    else:
                        zero_rows += 1
                file_info["all_rows_valid"] = valid
                file_info["nonzero_rows"] = nonzero_rows
                file_info["zero_rows"] = zero_rows
                if timestamps:
                    file_info["first_timestamp"] = _format_ts(min(timestamps))
                    file_info["last_timestamp"] = _format_ts(max(timestamps))
        result["files"][filename] = file_info

    feature_name_map = {
        "binance": "binance_ft.csv",
        "coinbase": "coinbase_ft.csv",
        "huobi": "huobi_ft.csv",
        "kraken": "kraken_ft.csv",
        "kucoin": "kucoin_ft.csv",
    }
    feature_file = FEATURE_DIR / feature_name_map.get(exchange, f"{exchange}_ft.csv")
    result["feature_csv"] = {
        "path": str(feature_file),
        "exists": feature_file.exists(),
        "rows": 0,
    }
    if feature_file.exists():
        with feature_file.open("r", encoding="utf-8", newline="") as handle:
            reader = csv.reader(handle)
            row_count = sum(1 for _ in reader)
        result["feature_csv"]["rows"] = max(row_count - 1, 0)

    return result


def print_report(report: dict[str, Any]) -> None:
    print(f"{report['exchange']} / {report['address']}")
    print(f"  address_dir_exists: {report['exists']}")
    for filename, info in report["files"].items():
        print(f"  {filename}:")
        print(f"    exists: {info['exists']}")
        print(f"    rows: {info['rows']}")
        print(f"    expected_columns: {info['expected_columns']}")
        print(f"    valid_row_shapes: {info['all_rows_valid']}")
        print(f"    nonzero_rows: {info['nonzero_rows']}")
        print(f"    zero_rows: {info['zero_rows']}")
        if info["first_timestamp"]:
            print(f"    first_timestamp: {info['first_timestamp']}")
            print(f"    last_timestamp: {info['last_timestamp']}")
    feature_csv = report["feature_csv"]
    print("  feature_csv:")
    print(f"    path: {feature_csv['path']}")
    print(f"    exists: {feature_csv['exists']}")
    print(f"    rows: {feature_csv['rows']}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Inspect generated exchange collection files.")
    parser.add_argument("--exchange", help="Exchange name to inspect")
    parser.add_argument("--address", help="Single address to inspect")
    parser.add_argument("--all", action="store_true", help="Inspect all configured exchanges and addresses")
    parser.add_argument("--root", type=Path, default=ROOT_DIR, help="Dataset root directory")
    args = parser.parse_args()

    wallets = load_wallets(WALLETS_FILE)

    if args.address and not args.exchange:
        raise SystemExit("--address requires --exchange")

    if args.address:
        print_report(inspect_address(args.exchange, args.address, args.root))
        return

    exchanges = list(wallets.keys()) if args.all or not args.exchange else [args.exchange]
    for exchange in exchanges:
        addresses = wallets.get(exchange, [])
        if not addresses:
            print(f"{exchange}: no addresses configured")
            continue
        print(f"{exchange}: {len(addresses)} address(es)")
        for address in addresses:
            print_report(inspect_address(exchange, address, args.root))


if __name__ == "__main__":
    main()
