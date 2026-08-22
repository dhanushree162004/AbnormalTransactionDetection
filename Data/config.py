from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()
ROOT_DIR = Path(__file__).resolve().parent
FEATURE_DIR = ROOT_DIR / "feature"
WALLETS_FILE = ROOT_DIR / "wallets.json"
LOG_FILE = ROOT_DIR / "collector.log"

ETHERSCAN_BASE_URL = "https://api.etherscan.io/v2/api"
ETHERSCAN_PRICE_CSV_URL = "https://etherscan.io/chart/etherprice?output=csv"
ETHERSCAN_API_KEY = os.getenv("ETHERSCAN_API_KEY", "").strip()
ETHERSCAN_CHAIN_ID = os.getenv("ETHERSCAN_CHAIN_ID", "1").strip()

REQUEST_TIMEOUT_SECONDS = float(os.getenv("ETHERSCAN_TIMEOUT", "30"))
REQUEST_RETRIES = int(os.getenv("ETHERSCAN_RETRIES", "3"))
REQUEST_BACKOFF_SECONDS = float(os.getenv("ETHERSCAN_BACKOFF_SECONDS", "2"))

SCHEDULER_INTERVAL_SECONDS = int(os.getenv("COLLECTOR_INTERVAL_SECONDS", "3600"))
MAX_ADDRESSES_PER_EXCHANGE = int(os.getenv("MAX_ADDRESSES_PER_EXCHANGE", "0"))
ETHERSCAN_PAGE_SIZE = int(os.getenv("ETHERSCAN_PAGE_SIZE", "1000"))
COLLECTOR_MODE = os.getenv("COLLECTOR_MODE", "window").strip().lower()
COLLECTOR_WRITE_FEATURE_CSVS = os.getenv("COLLECTOR_WRITE_FEATURE_CSVS", "0").strip() == "1"
COLLECTOR_WINDOW_DAYS = int(os.getenv("COLLECTOR_WINDOW_DAYS", "30"))
COLLECTOR_CHUNK_DAYS = int(os.getenv("COLLECTOR_CHUNK_DAYS", "30"))
COLLECTOR_START_DATE = os.getenv("COLLECTOR_START_DATE", "").strip()
COLLECTOR_END_DATE = os.getenv("COLLECTOR_END_DATE", "").strip()

COLLECTOR_START_DATE_BINANCE = os.getenv("COLLECTOR_START_DATE_BINANCE", "").strip()
COLLECTOR_END_DATE_BINANCE = os.getenv("COLLECTOR_END_DATE_BINANCE", "").strip()
COLLECTOR_START_DATE_COINBASE = os.getenv("COLLECTOR_START_DATE_COINBASE", "").strip()
COLLECTOR_END_DATE_COINBASE = os.getenv("COLLECTOR_END_DATE_COINBASE", "").strip()
COLLECTOR_START_DATE_HUOBI = os.getenv("COLLECTOR_START_DATE_HUOBI", "").strip()
COLLECTOR_END_DATE_HUOBI = os.getenv("COLLECTOR_END_DATE_HUOBI", "").strip()
COLLECTOR_START_DATE_KRAKEN = os.getenv("COLLECTOR_START_DATE_KRAKEN", "").strip()
COLLECTOR_END_DATE_KRAKEN = os.getenv("COLLECTOR_END_DATE_KRAKEN", "").strip()
COLLECTOR_START_DATE_KUCOIN = os.getenv("COLLECTOR_START_DATE_KUCOIN", "").strip()
COLLECTOR_END_DATE_KUCOIN = os.getenv("COLLECTOR_END_DATE_KUCOIN", "").strip()
COLLECTOR_START_DATE_OKEX = os.getenv("COLLECTOR_START_DATE_OKEX", "").strip()
COLLECTOR_END_DATE_OKEX = os.getenv("COLLECTOR_END_DATE_OKEX", "").strip()

FEATURE_NAMES = [
    "ether_account_balance",
    "usd_eth",
    "historic_usd_val",
    "transaction_count_total",
    "transaction_count_sent",
    "transaction_count_recv",
    "eth_fee_spent",
    "eth_fee_used",
]
