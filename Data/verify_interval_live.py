from __future__ import annotations

import argparse
from datetime import date, datetime, timedelta, timezone
from typing import Any

try:
    from .config import ETHERSCAN_API_KEY
    from .etherscan import EtherscanClient
    from .build_dataset import (
        _collection_block_window,
        _collection_date_range,
        _current_eth_price,
        _summarize_address,
    )
except ImportError:  # pragma: no cover - direct script execution fallback
    from config import ETHERSCAN_API_KEY
    from etherscan import EtherscanClient
    from build_dataset import (
        _collection_block_window,
        _collection_date_range,
        _current_eth_price,
        _summarize_address,
    )


def _parse_date(value: str) -> date:
    return datetime.strptime(value[:10], "%Y-%m-%d").date()


def _count_nonzero(rows: list[list[Any]]) -> int:
    count = 0
    for row in rows:
        if any(value not in {0, 0.0, "0", "0.0", "0(Sent) + 0(Recv)", "0 (Sent) + 0 (Recv)"} for value in row[1:]):
            count += 1
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Verify one address over a live Etherscan interval.")
    parser.add_argument("--address", required=True, help="Ethereum address to inspect")
    parser.add_argument("--start-date", help="Start date in YYYY-MM-DD format")
    parser.add_argument("--end-date", help="End date in YYYY-MM-DD format")
    parser.add_argument("--window-days", type=int, default=30, help="Fallback lookback window in days")
    args = parser.parse_args()

    client = EtherscanClient(api_key=ETHERSCAN_API_KEY)

    if args.start_date or args.end_date:
        end_day = _parse_date(args.end_date) if args.end_date else datetime.now(timezone.utc).date()
        if args.start_date:
            start_day = _parse_date(args.start_date)
        else:
            start_day = end_day - timedelta(days=max(args.window_days, 1) - 1)
    else:
        start_day, end_day = _collection_date_range()

    start_block, end_block = _collection_block_window(client, start_day, end_day)
    price = _current_eth_price(client)
    txs = client.get_all_transactions(args.address, startblock=start_block, endblock=end_block)
    token_txs = client.get_all_token_transactions(args.address, startblock=start_block, endblock=end_block)
    day_metrics, plotdata1, plotdata2, plotdata3, plotdata6 = _summarize_address(
        client,
        args.address,
        {start_day: price},
        start_day=start_day,
        end_day=end_day,
        start_block=start_block,
        end_block=end_block,
    )

    print(f"address: {args.address}")
    print(f"window: {start_day.isoformat()} -> {end_day.isoformat()}")
    print(f"blocks: {start_block} -> {end_block}")
    print(f"raw_txlist_rows: {len(txs)}")
    print(f"raw_tokentx_rows: {len(token_txs)}")
    print(f"days_returned: {len(day_metrics)}")
    print(f"plotdata1_rows: {len(plotdata1)} nonzero_rows: {_count_nonzero(plotdata1)}")
    print(f"plotdata2_rows: {len(plotdata2)} nonzero_rows: {_count_nonzero(plotdata2)}")
    print(f"plotdata3_rows: {len(plotdata3)} nonzero_rows: {_count_nonzero(plotdata3)}")
    print(f"plotdata6_rows: {len(plotdata6)} nonzero_rows: {_count_nonzero(plotdata6)}")
    if plotdata1:
        print(f"first_timestamp: {plotdata1[0][0]}")
        print(f"last_timestamp: {plotdata1[-1][0]}")


if __name__ == "__main__":
    main()
