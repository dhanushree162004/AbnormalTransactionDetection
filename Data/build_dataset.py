from __future__ import annotations

import csv
import json
import logging
from collections import defaultdict
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from pathlib import Path
from typing import Any
from urllib.request import Request, urlopen

try:
    from .config import (
        ETHERSCAN_API_KEY,
        ETHERSCAN_PRICE_CSV_URL,
        COLLECTOR_MODE,
        COLLECTOR_END_DATE,
        COLLECTOR_END_DATE_BINANCE,
        COLLECTOR_END_DATE_COINBASE,
        COLLECTOR_END_DATE_HUOBI,
        COLLECTOR_END_DATE_KRAKEN,
        COLLECTOR_END_DATE_KUCOIN,
        COLLECTOR_END_DATE_OKEX,
        COLLECTOR_START_DATE,
        COLLECTOR_START_DATE_BINANCE,
        COLLECTOR_START_DATE_COINBASE,
        COLLECTOR_START_DATE_HUOBI,
        COLLECTOR_START_DATE_KRAKEN,
        COLLECTOR_START_DATE_KUCOIN,
        COLLECTOR_START_DATE_OKEX,
        COLLECTOR_WRITE_FEATURE_CSVS,
        COLLECTOR_WINDOW_DAYS,
        FEATURE_DIR,
        FEATURE_NAMES,
        LOG_FILE,
        MAX_ADDRESSES_PER_EXCHANGE,
        REQUEST_BACKOFF_SECONDS,
        REQUEST_RETRIES,
        REQUEST_TIMEOUT_SECONDS,
        ROOT_DIR,
        WALLETS_FILE,
    )
    from .etherscan import EtherscanClient
    from .json_utils import load_json, load_wallets, save_json
except ImportError:  # pragma: no cover - direct script execution fallback
    from config import (
        ETHERSCAN_API_KEY,
        ETHERSCAN_PRICE_CSV_URL,
        COLLECTOR_MODE,
        COLLECTOR_END_DATE,
        COLLECTOR_END_DATE_BINANCE,
        COLLECTOR_END_DATE_COINBASE,
        COLLECTOR_END_DATE_HUOBI,
        COLLECTOR_END_DATE_KRAKEN,
        COLLECTOR_END_DATE_KUCOIN,
        COLLECTOR_END_DATE_OKEX,
        COLLECTOR_START_DATE,
        COLLECTOR_START_DATE_BINANCE,
        COLLECTOR_START_DATE_COINBASE,
        COLLECTOR_START_DATE_HUOBI,
        COLLECTOR_START_DATE_KRAKEN,
        COLLECTOR_START_DATE_KUCOIN,
        COLLECTOR_START_DATE_OKEX,
        COLLECTOR_WRITE_FEATURE_CSVS,
        COLLECTOR_WINDOW_DAYS,
        FEATURE_DIR,
        FEATURE_NAMES,
        LOG_FILE,
        MAX_ADDRESSES_PER_EXCHANGE,
        REQUEST_BACKOFF_SECONDS,
        REQUEST_RETRIES,
        REQUEST_TIMEOUT_SECONDS,
        ROOT_DIR,
        WALLETS_FILE,
    )
    from etherscan import EtherscanClient
    from json_utils import load_json, load_wallets, save_json


LOGGER = logging.getLogger("dataset_builder")
WEI_PER_ETH = Decimal("1000000000000000000")


@dataclass
class DayMetrics:
    balance_eth: Decimal = Decimal("0")
    usd_eth: Decimal = Decimal("0")
    historic_usd_val: Decimal = Decimal("0")
    transaction_count_total: int = 0
    transaction_count_sent: int = 0
    transaction_count_recv: int = 0
    eth_fee_spent: Decimal = Decimal("0")
    eth_fee_used: int = 0
    token_transfers: int = 0
    outbound_transfers: int = 0
    inbound_transfers: int = 0
    unique_address_sent: int = 0
    unique_address_recv: int = 0
    token_contracts_count: int = 0
    ethereum_transactions: int = 0
    unique_outgoing_address: int = 0
    unique_incoming_address: int = 0
    ether_sent_out: Decimal = Decimal("0")
    ether_recv_in: Decimal = Decimal("0")


def configure_logging() -> None:
    if LOGGER.handlers:
        return

    LOGGER.setLevel(logging.INFO)
    formatter = logging.Formatter("%(asctime)s %(levelname)s %(message)s")

    console = logging.StreamHandler()
    console.setFormatter(formatter)
    LOGGER.addHandler(console)

    LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    file_handler = logging.FileHandler(LOG_FILE, encoding="utf-8")
    file_handler.setFormatter(formatter)
    LOGGER.addHandler(file_handler)


def _request_text(url: str, timeout: float = REQUEST_TIMEOUT_SECONDS) -> str:
    request = Request(url, headers={"User-Agent": "Mozilla/5.0"})
    last_error: Exception | None = None
    for attempt in range(1, REQUEST_RETRIES + 1):
        try:
            with urlopen(request, timeout=timeout) as response:
                return response.read().decode("utf-8", errors="replace")
        except Exception as exc:  # pragma: no cover - network failures vary
            last_error = exc
            if attempt < REQUEST_RETRIES:
                import time

                time.sleep(REQUEST_BACKOFF_SECONDS * attempt)
    raise RuntimeError(f"Failed to fetch {url}") from last_error


def _utc_day(ts_seconds: int) -> date:
    return datetime.fromtimestamp(ts_seconds, tz=timezone.utc).date()


def _day_to_timestamp_ms(day_value: date) -> int:
    return int(datetime(day_value.year, day_value.month, day_value.day, tzinfo=timezone.utc).timestamp() * 1000)


def _ensure_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)


def _append_snapshot_rows(path: Path, new_rows: list[list[Any]]) -> None:
    existing = load_json(path, [])
    if not isinstance(existing, list):
        existing = []

    rows_by_timestamp: dict[Any, list[Any]] = {}
    for row in existing:
        if isinstance(row, list) and row:
            rows_by_timestamp[row[0]] = row

    for row in new_rows:
        if isinstance(row, list) and row:
            rows_by_timestamp[row[0]] = row

    ordered_rows = [rows_by_timestamp[key] for key in sorted(rows_by_timestamp)]
    save_json(path, ordered_rows)


def _append_csv_row(path: Path, fieldnames: list[str], row: dict[str, Any]) -> None:
    _ensure_dir(path.parent)
    file_exists = path.exists()
    with path.open("a", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        if not file_exists:
            writer.writeheader()
        writer.writerow(row)


def _load_price_history() -> dict[date, Decimal]:
    client = EtherscanClient()

    try:
        startdate = "2017-01-01"
        enddate = datetime.now(timezone.utc).date().isoformat()
        rows = client.get_eth_daily_prices(startdate=startdate, enddate=enddate)
        price_by_day: dict[date, Decimal] = {}
        for row in rows:
            day_text = str(row.get("UTCDate", "")).strip()
            price_text = str(row.get("value", "")).strip().replace(",", "")
            if not day_text or not price_text:
                continue
            try:
                parsed_day = datetime.strptime(day_text[:10], "%Y-%m-%d").date()
                price_by_day[parsed_day] = Decimal(price_text)
            except Exception:
                continue
        if price_by_day:
            return price_by_day
        LOGGER.warning("No usable rows found in Etherscan ethdailyprice response")
    except Exception:
        LOGGER.warning("Historical ETH price endpoint failed; using a constant price of 1.0")
    current_price = Decimal("1")
    today = datetime.now(timezone.utc).date()
    return {today: current_price}


def _normalize_address(address: str) -> str:
    return address.strip().lower()


def _aggregate_day_maps(day_maps: list[dict[date, DayMetrics]]) -> dict[date, DayMetrics]:
    merged: dict[date, DayMetrics] = {}
    for day_map in day_maps:
        for day, metrics in day_map.items():
            target = merged.setdefault(day, DayMetrics())
            target.balance_eth += metrics.balance_eth
            target.usd_eth = metrics.usd_eth
            target.historic_usd_val += metrics.historic_usd_val
            target.transaction_count_total += metrics.transaction_count_total
            target.transaction_count_sent += metrics.transaction_count_sent
            target.transaction_count_recv += metrics.transaction_count_recv
            target.eth_fee_spent += metrics.eth_fee_spent
            target.eth_fee_used += metrics.eth_fee_used
            target.token_transfers += metrics.token_transfers
            target.outbound_transfers += metrics.outbound_transfers
            target.inbound_transfers += metrics.inbound_transfers
            target.unique_address_sent += metrics.unique_address_sent
            target.unique_address_recv += metrics.unique_address_recv
            target.token_contracts_count += metrics.token_contracts_count
            target.ethereum_transactions += metrics.ethereum_transactions
            target.unique_outgoing_address += metrics.unique_outgoing_address
            target.unique_incoming_address += metrics.unique_incoming_address
            target.ether_sent_out += metrics.ether_sent_out
            target.ether_recv_in += metrics.ether_recv_in
    return merged


def _current_snapshot_window(client: EtherscanClient) -> tuple[date, int, int]:
    now = datetime.now(timezone.utc)
    snapshot_day = now.date()
    day_start = datetime(snapshot_day.year, snapshot_day.month, snapshot_day.day, tzinfo=timezone.utc)
    try:
        start_block = client.get_block_number_by_time(int(day_start.timestamp()), closest="before")
    except Exception:
        LOGGER.warning("Failed to resolve snapshot start block; falling back to block 0")
        start_block = 0
    try:
        end_block = client.get_block_number_by_time(int(now.timestamp()), closest="before")
    except Exception:
        LOGGER.warning("Failed to resolve snapshot end block; using the start block")
        end_block = start_block
    if end_block < start_block:
        end_block = start_block
    return snapshot_day, start_block, end_block


def _current_eth_price(client: EtherscanClient) -> Decimal:
    try:
        return Decimal(str(client.get_eth_price_usd()))
    except Exception:
        LOGGER.warning("Current ETH price lookup failed; using a constant price of 1.0")
        return Decimal("1")


def _parse_date(value: str) -> date | None:
    value = value.strip()
    if not value:
        return None
    try:
        return datetime.strptime(value[:10], "%Y-%m-%d").date()
    except ValueError as exc:
        raise RuntimeError(f"Invalid date value: {value}") from exc


def _exchange_date_overrides(exchange: str) -> tuple[str, str]:
    exchange = exchange.strip().lower()
    if exchange == "binance":
        return COLLECTOR_START_DATE_BINANCE, COLLECTOR_END_DATE_BINANCE
    if exchange == "coinbase":
        return COLLECTOR_START_DATE_COINBASE, COLLECTOR_END_DATE_COINBASE
    if exchange == "huobi":
        return COLLECTOR_START_DATE_HUOBI, COLLECTOR_END_DATE_HUOBI
    if exchange == "kraken":
        return COLLECTOR_START_DATE_KRAKEN, COLLECTOR_END_DATE_KRAKEN
    if exchange == "kucoin":
        return COLLECTOR_START_DATE_KUCOIN, COLLECTOR_END_DATE_KUCOIN
    if exchange == "okex":
        return COLLECTOR_START_DATE_OKEX, COLLECTOR_END_DATE_OKEX
    return "", ""


def _collection_date_range(exchange: str) -> tuple[date, date]:
    today = datetime.now(timezone.utc).date()
    start_text, end_text = _exchange_date_overrides(exchange)
    start = _parse_date(start_text) if start_text else _parse_date(COLLECTOR_START_DATE)
    end = _parse_date(end_text) if end_text else _parse_date(COLLECTOR_END_DATE)

    if start is None and end is None:
        interval_days = max(COLLECTOR_WINDOW_DAYS, 1)
        end = today
        start = today - timedelta(days=interval_days - 1)
    elif start is None:
        start = end - timedelta(days=max(COLLECTOR_WINDOW_DAYS, 1) - 1) if end else today
    elif end is None:
        end = today

    if start > end:
        start, end = end, start

    return start, end


def _collection_block_window(client: EtherscanClient, start_day: date, end_day: date) -> tuple[int, int]:
    start_ts = int(datetime(start_day.year, start_day.month, start_day.day, tzinfo=timezone.utc).timestamp())
    end_ts = int(
        datetime(end_day.year, end_day.month, end_day.day, 23, 59, 59, tzinfo=timezone.utc).timestamp()
    )

    try:
        start_block = client.get_block_number_by_time(start_ts, closest="before")
    except Exception:
        LOGGER.warning("Failed to resolve collection start block; falling back to block 0")
        start_block = 0

    try:
        end_block = client.get_block_number_by_time(end_ts, closest="before")
    except Exception:
        LOGGER.warning("Failed to resolve collection end block; using an open-ended range")
        end_block = 99999999

    if end_block < start_block:
        end_block = 99999999
    return start_block, end_block


def _summarize_address(
    client: EtherscanClient,
    address: str,
    price_by_day: dict[date, Decimal],
    start_day: date | None = None,
    end_day: date | None = None,
    start_block: int | None = None,
    end_block: int | None = None,
) -> tuple[dict[date, DayMetrics], list[list[Any]], list[list[Any]], list[list[Any]], list[list[Any]]]:
    normalized = _normalize_address(address)
    balance_eth = Decimal(str(client.get_balance_eth(normalized)))
    return _summarize_address_window(
        client,
        normalized,
        balance_eth,
        price_by_day,
        start_day=start_day,
        end_day=end_day,
        start_block=start_block,
        end_block=end_block,
    )


def _summarize_address_window(
    client: EtherscanClient,
    normalized: str,
    balance_eth: Decimal,
    price_by_day: dict[date, Decimal],
    start_day: date | None = None,
    end_day: date | None = None,
    start_block: int | None = None,
    end_block: int | None = None,
) -> tuple[dict[date, DayMetrics], list[list[Any]], list[list[Any]], list[list[Any]], list[list[Any]]]:
    txs = client.get_all_transactions(
        normalized,
        startblock=0 if start_block is None else start_block,
        endblock=99999999 if end_block is None else end_block,
    )
    token_txs = client.get_all_token_transactions(
        normalized,
        startblock=0 if start_block is None else start_block,
        endblock=99999999 if end_block is None else end_block,
    )

    if txs or token_txs:
        all_days = [
            _utc_day(int(tx.get("timeStamp", "0"))) for tx in txs
        ] + [
            _utc_day(int(tx.get("timeStamp", "0"))) for tx in token_txs
        ]
        first_day = min(all_days)
        last_day = max(all_days)
        if start_day is not None:
            first_day = max(first_day, start_day)
        if end_day is not None:
            last_day = min(last_day, end_day)
    else:
        if start_day is not None:
            first_day = start_day
        elif end_day is not None:
            first_day = end_day
        else:
            first_day = datetime.now(timezone.utc).date()
        last_day = end_day or first_day

    days: list[date] = []
    current = first_day
    while current <= last_day:
        days.append(current)
        current += timedelta(days=1)

    eth_out_by_day: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
    eth_in_by_day: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
    total_count_by_day: dict[date, int] = defaultdict(int)
    sent_count_by_day: dict[date, int] = defaultdict(int)
    recv_count_by_day: dict[date, int] = defaultdict(int)
    fee_spent_by_day: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
    fee_used_by_day: dict[date, int] = defaultdict(int)
    outgoing_targets_by_day: dict[date, set[str]] = defaultdict(set)
    incoming_sources_by_day: dict[date, set[str]] = defaultdict(set)

    token_total_by_day: dict[date, int] = defaultdict(int)
    token_out_by_day: dict[date, int] = defaultdict(int)
    token_in_by_day: dict[date, int] = defaultdict(int)
    token_sent_targets_by_day: dict[date, set[str]] = defaultdict(set)
    token_recv_sources_by_day: dict[date, set[str]] = defaultdict(set)
    token_contracts_by_day: dict[date, set[str]] = defaultdict(set)

    for tx in txs:
        day = _utc_day(int(tx.get("timeStamp", "0")))
        if day < first_day or day > last_day:
            continue

        total_count_by_day[day] += 1
        from_address = _normalize_address(str(tx.get("from", "")))
        to_address = _normalize_address(str(tx.get("to", "")))
        value_eth = Decimal(str(tx.get("value", "0"))) / WEI_PER_ETH
        gas_used = Decimal(str(tx.get("gasUsed", "0")))
        gas_price = Decimal(str(tx.get("gasPrice", "0")))

        if from_address == normalized:
            sent_count_by_day[day] += 1
            eth_out_by_day[day] += value_eth
            fee_spent_by_day[day] += (gas_used * gas_price) / WEI_PER_ETH
            fee_used_by_day[day] += int(gas_used)
            if to_address:
                outgoing_targets_by_day[day].add(to_address)
        if to_address == normalized:
            recv_count_by_day[day] += 1
            eth_in_by_day[day] += value_eth
            if from_address:
                incoming_sources_by_day[day].add(from_address)

    for tx in token_txs:
        day = _utc_day(int(tx.get("timeStamp", "0")))
        if day < first_day or day > last_day:
            continue

        token_total_by_day[day] += 1
        from_address = _normalize_address(str(tx.get("from", "")))
        to_address = _normalize_address(str(tx.get("to", "")))
        contract_address = _normalize_address(str(tx.get("contractAddress", "")))

        if from_address == normalized:
            token_out_by_day[day] += 1
            if to_address:
                token_sent_targets_by_day[day].add(to_address)
        if to_address == normalized:
            token_in_by_day[day] += 1
            if from_address:
                token_recv_sources_by_day[day].add(from_address)
        if contract_address:
            token_contracts_by_day[day].add(contract_address)

    balance_by_day: dict[date, Decimal] = {}
    running_out = Decimal("0")
    running_in = Decimal("0")
    for day in reversed(days):
        balance_by_day[day] = balance_eth + running_out - running_in
        running_out += eth_out_by_day[day]
        running_in += eth_in_by_day[day]

    latest_price = price_by_day[min(price_by_day)]
    last_seen_price = latest_price
    day_metrics: dict[date, DayMetrics] = {}
    plotdata1: list[list[Any]] = []
    plotdata2: list[list[Any]] = []
    plotdata3: list[list[Any]] = []
    plotdata6: list[list[Any]] = []

    native_active_days = [day for day in days if total_count_by_day[day] or sent_count_by_day[day] or recv_count_by_day[day]]
    token_active_days = [day for day in days if token_total_by_day[day] or token_out_by_day[day] or token_in_by_day[day]]

    if not days:
        return day_metrics, plotdata1, plotdata2, plotdata3, plotdata6

    if not native_active_days:
        native_active_days = days[-1:]
    if not token_active_days:
        token_active_days = days[-1:]

    for day in days:
        price = price_by_day.get(day, last_seen_price)
        last_seen_price = price
        balance = balance_by_day[day]
        day_metrics[day] = DayMetrics(
            balance_eth=balance,
            usd_eth=price,
            historic_usd_val=balance * price,
            transaction_count_total=total_count_by_day[day],
            transaction_count_sent=sent_count_by_day[day],
            transaction_count_recv=recv_count_by_day[day],
            eth_fee_spent=fee_spent_by_day[day],
            eth_fee_used=fee_used_by_day[day],
            token_transfers=token_total_by_day[day],
            outbound_transfers=token_out_by_day[day],
            inbound_transfers=token_in_by_day[day],
            unique_address_sent=len(token_sent_targets_by_day[day]),
            unique_address_recv=len(token_recv_sources_by_day[day]),
            token_contracts_count=len(token_contracts_by_day[day]),
            ethereum_transactions=total_count_by_day[day],
            unique_outgoing_address=len(outgoing_targets_by_day[day]),
            unique_incoming_address=len(incoming_sources_by_day[day]),
            ether_sent_out=eth_out_by_day[day],
            ether_recv_in=eth_in_by_day[day],
        )

    for day in native_active_days:
        metrics = day_metrics[day]

        timestamp_ms = _day_to_timestamp_ms(day)
        plotdata1.append(
            [
                timestamp_ms,
                float(metrics.balance_eth),
                float(metrics.usd_eth),
                float(metrics.historic_usd_val),
                0,
                int(metrics.transaction_count_total),
                f"{metrics.transaction_count_sent}(Sent) + {metrics.transaction_count_recv}(Recv)",
                float(metrics.eth_fee_spent),
                0,
                int(metrics.eth_fee_used),
            ]
        )
        plotdata3.append(
            [
                timestamp_ms,
                int(metrics.ethereum_transactions),
                0,
                0,
                int(metrics.unique_outgoing_address),
                int(metrics.unique_incoming_address),
            ]
        )
        plotdata6.append(
            [
                timestamp_ms,
                float(metrics.ether_sent_out),
                float(metrics.ether_recv_in),
            ]
        )

    for day in token_active_days:
        metrics = day_metrics[day]
        timestamp_ms = _day_to_timestamp_ms(day)
        plotdata2.append(
            [
                timestamp_ms,
                int(metrics.token_transfers),
                int(metrics.outbound_transfers),
                int(metrics.inbound_transfers),
                int(metrics.unique_address_sent),
                int(metrics.unique_address_recv),
                int(metrics.token_contracts_count),
            ]
        )

    return day_metrics, plotdata1, plotdata2, plotdata3, plotdata6


def _collect_snapshot_exchange(
    client: EtherscanClient,
    exchange: str,
    clean_addresses: list[str],
) -> None:
    snapshot_day, start_block, end_block = _current_snapshot_window(client)
    current_price = _current_eth_price(client)
    price_by_day = {snapshot_day: current_price}

    LOGGER.info(
        "[%s] Snapshot window %s blocks %s-%s",
        exchange,
        snapshot_day.isoformat(),
        start_block,
        end_block,
    )

    exchange_day_maps: list[dict[date, DayMetrics]] = []
    feature_rows_to_append: list[dict[str, Any]] = []
    for index, address in enumerate(clean_addresses, start=1):
        LOGGER.info("[%s] Snapshot address %d/%d: %s", exchange, index, len(clean_addresses), address)
        try:
            day_metrics, plotdata1, plotdata2, plotdata3, plotdata6 = _summarize_address(
                client,
                address,
                price_by_day,
                start_day=snapshot_day,
                end_day=snapshot_day,
                start_block=start_block,
                end_block=end_block,
            )
        except Exception:
            LOGGER.exception("Failed to collect snapshot for address %s in %s", address, exchange)
            continue

        exchange_day_maps.append(day_metrics)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata1.json", plotdata1)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata2.json", plotdata2)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata3.json", plotdata3)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata6.json", plotdata6)
        LOGGER.info("Wrote snapshot plotdata for %s / %s", exchange, address)

    if not exchange_day_maps:
        LOGGER.warning("No snapshot data could be built for %s", exchange)
        return

    merged_days = _aggregate_day_maps(exchange_day_maps)
    ordered_days = sorted(merged_days)

    ordered_metrics = [merged_days[day] for day in ordered_days]
    transaction_amount_usd_origin = [
        float((m.ether_sent_out + m.ether_recv_in) * m.usd_eth) for m in ordered_metrics
    ]
    feature_rows = {
        "transaction_amount_usd": transaction_amount_usd_origin,
        "usd_eth": [float(m.usd_eth) for m in ordered_metrics],
        "historic_usd_val": [float(m.historic_usd_val) for m in ordered_metrics],
        "transaction_count_total": [int(m.transaction_count_total) for m in ordered_metrics],
        "transaction_count_sent": [int(m.transaction_count_sent) for m in ordered_metrics],
        "transaction_count_recv": [int(m.transaction_count_recv) for m in ordered_metrics],
        "eth_fee_spent": [float(m.eth_fee_spent) for m in ordered_metrics],
        "eth_fee_used": [int(m.eth_fee_used) for m in ordered_metrics],
        "token_transfers": [int(m.token_transfers) for m in ordered_metrics],
        "outbound_transfers": [int(m.outbound_transfers) for m in ordered_metrics],
        "inbound_transfers": [int(m.inbound_transfers) for m in ordered_metrics],
        "unique_address_sent": [int(m.unique_address_sent) for m in ordered_metrics],
        "unique_address_recv": [int(m.unique_address_recv) for m in ordered_metrics],
        "token_contracts_count": [int(m.token_contracts_count) for m in ordered_metrics],
        "unique_outgoing_address": [int(m.unique_outgoing_address) for m in ordered_metrics],
        "unique_incoming_address": [int(m.unique_incoming_address) for m in ordered_metrics],
        "ether_sent_out": [float(m.ether_sent_out) for m in ordered_metrics],
        "ether_recv_in": [float(m.ether_recv_in) for m in ordered_metrics],
        "account_balance": [float(m.balance_eth) for m in ordered_metrics],
    }

    if exchange == "binance":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "historic_usd_val": feature_rows["historic_usd_val"],
            "transaction_count_total": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
        }
        important_name = "binance_ft.csv"
        unimportant_name = "binance_ft_not_important.csv"
    elif exchange == "coinbase":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balace": feature_rows["account_balance"],
            "historic_usd_val": feature_rows["historic_usd_val"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
        }
        important_name = "coinbase_ft.csv"
        unimportant_name = "coinbase_ft_not_important.csv"
    elif exchange == "huobi":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "historic_usd_val": feature_rows["historic_usd_val"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "ether_sent_out": feature_rows["ether_sent_out"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        important_name = "huobi_ft.csv"
        unimportant_name = "huobi_ft_not_important.csv"
    elif exchange == "kraken":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "token_tranfers": feature_rows["token_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        important_name = "kraken_ft.csv"
        unimportant_name = "kraken_ft_not_important.csv"
    elif exchange == "kucoin":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        important_name = "kucoin_ft.csv"
        unimportant_name = "kucoin_ft_not_important.csv"
    else:
        important_columns = {}
        unimportant_columns = {}
        important_name = ""
        unimportant_name = ""

    if COLLECTOR_WRITE_FEATURE_CSVS:
        def append_csv(filename: str, columns: dict[str, list[Any]]) -> None:
            if not columns:
                return
            path = FEATURE_DIR / filename
            file_exists = path.exists()
            with path.open("a", newline="", encoding="utf-8") as handle:
                writer = csv.DictWriter(handle, fieldnames=list(columns.keys()))
                if not file_exists:
                    writer.writeheader()
                for index in range(len(next(iter(columns.values())))):
                    writer.writerow({key: values[index] for key, values in columns.items()})

        append_csv(important_name, important_columns)
        append_csv(unimportant_name, unimportant_columns)
        LOGGER.info("Wrote snapshot feature CSVs for %s", exchange)


def _collect_interval_exchange(
    client: EtherscanClient,
    exchange: str,
    clean_addresses: list[str],
) -> None:
    start_day, end_day = _collection_date_range(exchange)
    start_block, end_block = _collection_block_window(client, start_day, end_day)
    current_price = _current_eth_price(client)
    price_by_day = {start_day: current_price}

    LOGGER.info(
        "[%s] Interval window %s -> %s blocks %s-%s",
        exchange,
        start_day.isoformat(),
        end_day.isoformat(),
        start_block,
        end_block,
    )

    exchange_day_maps: list[dict[date, DayMetrics]] = []
    for index, address in enumerate(clean_addresses, start=1):
        LOGGER.info("[%s] Interval address %d/%d: %s", exchange, index, len(clean_addresses), address)
        try:
            day_metrics, plotdata1, plotdata2, plotdata3, plotdata6 = _summarize_address(
                client,
                address,
                price_by_day,
                start_day=start_day,
                end_day=end_day,
                start_block=start_block,
                end_block=end_block,
            )
        except Exception:
            LOGGER.exception("Failed to collect interval data for address %s in %s", address, exchange)
            continue

        exchange_day_maps.append(day_metrics)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata1.json", plotdata1)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata2.json", plotdata2)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata3.json", plotdata3)
        _append_snapshot_rows(ROOT_DIR / exchange / address / "plotdata6.json", plotdata6)
        LOGGER.info("Wrote interval plotdata for %s / %s", exchange, address)

    if not exchange_day_maps:
        LOGGER.warning("No interval data could be built for %s", exchange)
        return

    merged_days = _aggregate_day_maps(exchange_day_maps)
    ordered_days = sorted(merged_days)
    if COLLECTOR_WRITE_FEATURE_CSVS:
        _write_feature_csvs(exchange, ordered_days, merged_days)
        LOGGER.info("Wrote interval feature CSVs for %s", exchange)


def _write_plotdata(exchange: str, address: str, plotdata: tuple[list[list[Any]], list[list[Any]], list[list[Any]], list[list[Any]]]) -> None:
    exchange_dir = ROOT_DIR / exchange / address
    _ensure_dir(exchange_dir)
    names = ["plotdata1.json", "plotdata2.json", "plotdata3.json", "plotdata6.json"]
    for name, rows in zip(names, plotdata):
        save_json(exchange_dir / name, rows)


def _write_exchange_wallet_csv(exchange: str, addresses: list[str]) -> None:
    exchange_csv = ROOT_DIR / f"{exchange}.csv"
    _ensure_dir(exchange_csv.parent)
    with exchange_csv.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=["address"])
        writer.writeheader()
        for address in addresses:
            writer.writerow({"address": address})


def _write_feature_csvs(exchange: str, days: list[date], metrics_by_day: dict[date, DayMetrics]) -> None:
    feature_root = FEATURE_DIR
    _ensure_dir(feature_root)

    ordered_metrics = [metrics_by_day[day] for day in days if day in metrics_by_day]
    transaction_amount_usd_origin = [
        float((m.ether_sent_out + m.ether_recv_in) * m.usd_eth) for m in ordered_metrics
    ]

    feature_rows = {
        "transaction_amount_usd": transaction_amount_usd_origin,
        "usd_eth": [float(m.usd_eth) for m in ordered_metrics],
        "historic_usd_val": [float(m.historic_usd_val) for m in ordered_metrics],
        "transaction_count_total": [int(m.transaction_count_total) for m in ordered_metrics],
        "transaction_count_sent": [int(m.transaction_count_sent) for m in ordered_metrics],
        "transaction_count_recv": [int(m.transaction_count_recv) for m in ordered_metrics],
        "eth_fee_spent": [float(m.eth_fee_spent) for m in ordered_metrics],
        "eth_fee_used": [int(m.eth_fee_used) for m in ordered_metrics],
        "token_transfers": [int(m.token_transfers) for m in ordered_metrics],
        "outbound_transfers": [int(m.outbound_transfers) for m in ordered_metrics],
        "inbound_transfers": [int(m.inbound_transfers) for m in ordered_metrics],
        "unique_address_sent": [int(m.unique_address_sent) for m in ordered_metrics],
        "unique_address_recv": [int(m.unique_address_recv) for m in ordered_metrics],
        "token_contracts_count": [int(m.token_contracts_count) for m in ordered_metrics],
        "unique_outgoing_address": [int(m.unique_outgoing_address) for m in ordered_metrics],
        "unique_incoming_address": [int(m.unique_incoming_address) for m in ordered_metrics],
        "ether_sent_out": [float(m.ether_sent_out) for m in ordered_metrics],
        "ether_recv_in": [float(m.ether_recv_in) for m in ordered_metrics],
        "account_balance": [float(m.balance_eth) for m in ordered_metrics],
    }

    important_columns: dict[str, list[Any]]
    unimportant_columns: dict[str, list[Any]]

    if exchange == "binance":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "historic_usd_val": feature_rows["historic_usd_val"],
            "transaction_count_total": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
        }
        important_name = "binance_ft.csv"
        unimportant_name = "binance_ft_not_important.csv"
    elif exchange == "coinbase":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balace": feature_rows["account_balance"],
            "historic_usd_val": feature_rows["historic_usd_val"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
        }
        important_name = "coinbase_ft.csv"
        unimportant_name = "coinbase_ft_not_important.csv"
    elif exchange == "huobi":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "historic_usd_val": feature_rows["historic_usd_val"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "ether_sent_out": feature_rows["ether_sent_out"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        important_name = "huobi_ft.csv"
        unimportant_name = "huobi_ft_not_important.csv"
    elif exchange == "kraken":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "token_tranfers": feature_rows["token_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        important_name = "kraken_ft.csv"
        unimportant_name = "kraken_ft_not_important.csv"
    elif exchange == "kucoin":
        important_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "usd_eth": feature_rows["usd_eth"],
            "transaction_count": feature_rows["transaction_count_total"],
            "transaction_count_sent": feature_rows["transaction_count_sent"],
            "eth_fee_spent": feature_rows["eth_fee_spent"],
            "eth_fee_used": feature_rows["eth_fee_used"],
            "token_transfers": feature_rows["token_transfers"],
            "outbound_transfers": feature_rows["outbound_transfers"],
            "inbound_transfers": feature_rows["inbound_transfers"],
            "unique_address_recv": feature_rows["unique_address_recv"],
            "unique_address_sent": feature_rows["unique_address_sent"],
            "unique_outgoing_address": feature_rows["unique_outgoing_address"],
        }
        unimportant_columns = {
            "transaction_amount_usd": feature_rows["transaction_amount_usd"],
            "account_balance": feature_rows["account_balance"],
            "transaction_count_recv": feature_rows["transaction_count_recv"],
            "token_contracts_count": feature_rows["token_contracts_count"],
            "unique_incoming_address": feature_rows["unique_incoming_address"],
            "ether_sent_out": feature_rows["ether_sent_out"],
            "ether_recv_in": feature_rows["ether_recv_in"],
        }
        important_name = "kucoin_ft.csv"
        unimportant_name = "kucoin_ft_not_important.csv"
    else:
        return

    def write_csv(filename: str, columns: dict[str, list[Any]]) -> None:
        path = feature_root / filename
        with path.open("w", newline="", encoding="utf-8") as handle:
            writer = csv.DictWriter(handle, fieldnames=list(columns.keys()))
            writer.writeheader()
            for index in range(len(next(iter(columns.values())))):
                writer.writerow({key: values[index] for key, values in columns.items()})

    write_csv(important_name, important_columns)
    write_csv(unimportant_name, unimportant_columns)


def build_dataset() -> None:
    configure_logging()
    wallets = load_wallets(WALLETS_FILE)
    if not wallets:
        raise RuntimeError("wallets.json is empty")

    client = EtherscanClient(api_key=ETHERSCAN_API_KEY)

    for exchange, addresses in wallets.items():
        raw_addresses = addresses if isinstance(addresses, list) else [addresses]
        clean_addresses = [_normalize_address(address) for address in raw_addresses]
        clean_addresses = [address for address in clean_addresses if address]
        if MAX_ADDRESSES_PER_EXCHANGE > 0:
            clean_addresses = clean_addresses[:MAX_ADDRESSES_PER_EXCHANGE]
        if not clean_addresses:
            LOGGER.warning("Skipping %s because no wallet addresses were supplied", exchange)
            continue

        LOGGER.info("Building %s with %d address(es)", exchange, len(clean_addresses))
        _write_exchange_wallet_csv(exchange, clean_addresses)
        if COLLECTOR_MODE == "snapshot":
            _collect_snapshot_exchange(client, exchange, clean_addresses)
            continue
        _collect_interval_exchange(client, exchange, clean_addresses)


def main() -> None:
    build_dataset()


if __name__ == "__main__":
    main()
