from __future__ import annotations

import logging
from decimal import Decimal
from typing import Iterable

try:
    from .config import FEATURE_DIR, FEATURE_NAMES, LOG_FILE, WALLETS_FILE
    from .etherscan import EtherscanClient
    from .json_utils import append_numeric_value, load_wallets
except ImportError:  # pragma: no cover - direct script execution fallback
    from config import FEATURE_DIR, FEATURE_NAMES, LOG_FILE, WALLETS_FILE
    from etherscan import EtherscanClient
    from json_utils import append_numeric_value, load_wallets


LOGGER = logging.getLogger("collector")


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


def _iter_addresses(addresses: Iterable[str]) -> list[str]:
    return [address.strip() for address in addresses if address and address.strip()]


def _append_features(exchange: str, values: dict[str, float | int]) -> None:
    exchange_dir = FEATURE_DIR / exchange
    exchange_dir.mkdir(parents=True, exist_ok=True)

    for feature_name in FEATURE_NAMES:
        append_numeric_value(exchange_dir / f"{feature_name}.json", values[feature_name])


def collect_once() -> None:
    configure_logging()
    wallets = load_wallets(WALLETS_FILE)
    client = EtherscanClient()
    eth_price = client.get_eth_price_usd()

    for exchange, addresses in wallets.items():
        normalized_addresses = _iter_addresses(addresses)
        if not normalized_addresses:
            LOGGER.warning("Skipping %s because no wallet addresses were provided", exchange)
            continue

        try:
            balances = [client.get_balance_eth(address) for address in normalized_addresses]
            tx_summaries = [client.summarize_transactions(address) for address in normalized_addresses]

            balance_eth = sum(balances)
            transaction_count_total = sum(summary.total for summary in tx_summaries)
            transaction_count_sent = sum(summary.sent for summary in tx_summaries)
            transaction_count_recv = sum(summary.received for summary in tx_summaries)
            eth_fee_spent = sum(summary.fee_spent_eth for summary in tx_summaries)
            eth_fee_used = sum(summary.fee_used for summary in tx_summaries)

            values: dict[str, float | int] = {
                "ether_account_balance": float(balance_eth),
                "usd_eth": float(eth_price),
                "historic_usd_val": float(Decimal(str(balance_eth)) * Decimal(str(eth_price))),
                "transaction_count_total": int(transaction_count_total),
                "transaction_count_sent": int(transaction_count_sent),
                "transaction_count_recv": int(transaction_count_recv),
                "eth_fee_spent": float(eth_fee_spent),
                "eth_fee_used": int(eth_fee_used),
            }

            _append_features(exchange, values)
            LOGGER.info("Collected snapshot for %s", exchange)
        except Exception:
            LOGGER.exception("Failed to collect data for %s", exchange)
            continue


def main() -> None:
    collect_once()


if __name__ == "__main__":
    main()
