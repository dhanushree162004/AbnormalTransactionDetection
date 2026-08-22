from __future__ import annotations

import json
import logging
import time
from dataclasses import dataclass
from decimal import Decimal
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import urlopen

try:
    from .config import (
        ETHERSCAN_API_KEY,
        ETHERSCAN_BASE_URL,
        ETHERSCAN_CHAIN_ID,
        ETHERSCAN_PAGE_SIZE,
        REQUEST_BACKOFF_SECONDS,
        REQUEST_RETRIES,
        REQUEST_TIMEOUT_SECONDS,
    )
except ImportError:  # pragma: no cover - direct script execution fallback
    from config import (
        ETHERSCAN_API_KEY,
        ETHERSCAN_BASE_URL,
        ETHERSCAN_CHAIN_ID,
        ETHERSCAN_PAGE_SIZE,
        REQUEST_BACKOFF_SECONDS,
        REQUEST_RETRIES,
        REQUEST_TIMEOUT_SECONDS,
    )


class EtherscanError(RuntimeError):
    pass


@dataclass
class TxSummary:
    total: int
    sent: int
    received: int
    fee_spent_eth: float
    fee_used: int


class EtherscanClient:
    def __init__(
        self,
        api_key: str | None = None,
        timeout: float = REQUEST_TIMEOUT_SECONDS,
        retries: int = REQUEST_RETRIES,
        backoff_seconds: float = REQUEST_BACKOFF_SECONDS,
    ) -> None:
        self.api_key = (api_key or ETHERSCAN_API_KEY).strip()
        self.timeout = timeout
        self.retries = retries
        self.backoff_seconds = backoff_seconds
        self.logger = logging.getLogger("dataset_builder")

    def _request(self, module: str, action: str, **params: Any) -> dict[str, Any]:
        if not self.api_key:
            raise EtherscanError(
                "Missing ETHERSCAN_API_KEY environment variable or config value"
            )

        query = {
            "chainid": ETHERSCAN_CHAIN_ID,
            "module": module,
            "action": action,
            "apikey": self.api_key,
            **{key: value for key, value in params.items() if value is not None},
        }
        url = f"{ETHERSCAN_BASE_URL}?{urlencode(query)}"
        # Keep request-level logging quiet; address-level progress is enough in the collector log.
        # self.logger.info(
        #     "Etherscan request module=%s action=%s address=%s page=%s",
        #     module,
        #     action,
        #     params.get("address", ""),
        #     params.get("page", ""),
        # )

        last_error: Exception | None = None
        for attempt in range(1, self.retries + 1):
            try:
                with urlopen(url, timeout=self.timeout) as response:
                    payload = response.read().decode("utf-8")
                data = json.loads(payload)
                if isinstance(data, dict):
                    return data
                raise EtherscanError("Unexpected response shape from Etherscan")
            except (HTTPError, URLError, json.JSONDecodeError, OSError) as exc:
                last_error = exc
                if attempt < self.retries:
                    time.sleep(self.backoff_seconds * attempt)

        raise EtherscanError(f"Etherscan request failed after {self.retries} attempts") from last_error

    @staticmethod
    def _is_result_window_too_large(data: dict[str, Any]) -> bool:
        message = str(data.get("message", "")).lower()
        result = data.get("result")
        return "result window is too large" in message or (
            isinstance(result, str) and "result window is too large" in result.lower()
        )

    def _fetch_address_window(
        self,
        module: str,
        action: str,
        address: str,
        startblock: int,
        endblock: int,
        offset: int,
        sort: str,
    ) -> list[dict[str, Any]]:
        transactions: list[dict[str, Any]] = []
        page = 1
        while True:
            # Page-by-page logging is noisy for high-activity wallets.
            # self.logger.info("Fetching %s page %d for %s", action, page, address)
            data = self._request(
                module,
                action,
                address=address,
                startblock=startblock,
                endblock=endblock,
                page=page,
                offset=offset,
                sort=sort,
            )
            status = data.get("status")
            message = str(data.get("message", "")).lower()
            result = data.get("result", [])

            if status == "0" and "no transactions" in message:
                break
            if self._is_result_window_too_large(data):
                raise EtherscanError(f"Result window too large for {address}: {data}")
            if not isinstance(result, list):
                raise EtherscanError(f"Unexpected {action} result for {address}: {data}")

            transactions.extend(item for item in result if isinstance(item, dict))
            if len(result) < offset:
                break
            page += 1

        return transactions

    def _fetch_address_range(
        self,
        action: str,
        address: str,
        startblock: int,
        endblock: int,
        offset: int,
        sort: str,
    ) -> list[dict[str, Any]]:
        if startblock > endblock:
            return []

        try:
            return self._fetch_address_window(
                "account",
                action,
                address=address,
                startblock=startblock,
                endblock=endblock,
                offset=offset,
                sort=sort,
            )
        except EtherscanError as exc:
            if "result window too large" not in str(exc).lower() or startblock >= endblock:
                raise

            mid = (startblock + endblock) // 2
            if mid <= startblock:
                mid = startblock + 1
            if mid > endblock:
                raise

            self.logger.warning(
                "Splitting %s window for %s: %s-%s", action, address, startblock, endblock
            )
            left = self._fetch_address_range(action, address, startblock, mid, offset, sort)
            right = self._fetch_address_range(action, address, mid + 1, endblock, offset, sort)
            return left + right

    def get_balance_eth(self, address: str) -> float:
        data = self._request("account", "balance", address=address, tag="latest")
        if data.get("status") not in {None, "1"} and "result" not in data:
            raise EtherscanError(str(data))
        result = data.get("result", "0")
        return float(Decimal(str(result)) / Decimal("1000000000000000000"))

    def get_eth_price_usd(self) -> float:
        data = self._request("stats", "ethprice")
        if data.get("status") not in {None, "1"} and "result" not in data:
            raise EtherscanError(f"Unexpected Etherscan ethprice response: {data}")

        result = data.get("result", {})
        if isinstance(result, dict):
            for key in ("ethusd", "EthUSD", "ethUsd", "ETHUSD"):
                if key in result:
                    return float(str(result[key]).replace("$", "").replace(",", ""))
        elif isinstance(result, str):
            cleaned = result.strip().replace("$", "").replace(",", "")
            try:
                return float(cleaned)
            except ValueError:
                pass

        if "ethusd" in data:
            return float(str(data["ethusd"]).replace("$", "").replace(",", ""))

        raise EtherscanError(f"Missing ethusd in Etherscan ethprice response: {data}")

    def get_eth_daily_prices(self, startdate: str, enddate: str) -> list[dict[str, Any]]:
        data = self._request(
            "stats",
            "ethdailyprice",
            startdate=startdate,
            enddate=enddate,
            sort="asc",
        )
        if data.get("status") not in {None, "1"} and "result" not in data:
            raise EtherscanError(f"Unexpected Etherscan ethdailyprice response: {data}")

        result = data.get("result", [])
        if isinstance(result, list):
            return [item for item in result if isinstance(item, dict)]
        raise EtherscanError(f"Unexpected ethdailyprice payload: {data}")

    def get_block_number_by_time(self, timestamp: int, closest: str = "before") -> int:
        data = self._request(
            "block",
            "getblocknobytime",
            timestamp=timestamp,
            closest=closest,
        )
        if data.get("status") not in {None, "1"} and "result" not in data:
            raise EtherscanError(f"Unexpected getblocknobytime response: {data}")

        result = data.get("result")
        try:
            return int(str(result))
        except (TypeError, ValueError) as exc:
            raise EtherscanError(f"Unexpected block number payload: {data}") from exc

    def get_all_transactions(
        self,
        address: str,
        startblock: int = 0,
        endblock: int = 99999999,
        offset: int = ETHERSCAN_PAGE_SIZE,
        sort: str = "asc",
    ) -> list[dict[str, Any]]:
        return self._fetch_address_range("txlist", address, startblock, endblock, offset, sort)

    def get_all_token_transactions(
        self,
        address: str,
        startblock: int = 0,
        endblock: int = 99999999,
        offset: int = ETHERSCAN_PAGE_SIZE,
        sort: str = "asc",
    ) -> list[dict[str, Any]]:
        return self._fetch_address_range("tokentx", address, startblock, endblock, offset, sort)

    def summarize_transactions(self, address: str) -> TxSummary:
        txs = self.get_all_transactions(address)
        sent = 0
        received = 0
        fee_spent = Decimal("0")
        fee_used = 0

        normalized_address = address.lower()
        for tx in txs:
            from_address = str(tx.get("from", "")).lower()
            to_address = str(tx.get("to", "")).lower()
            gas_used = Decimal(str(tx.get("gasUsed", "0")))
            gas_price = Decimal(str(tx.get("gasPrice", "0")))

            if from_address == normalized_address:
                sent += 1
                fee_spent += (gas_used * gas_price) / Decimal("1000000000000000000")
                fee_used += int(gas_used)
            if to_address == normalized_address:
                received += 1

        return TxSummary(
            total=len(txs),
            sent=sent,
            received=received,
            fee_spent_eth=float(fee_spent),
            fee_used=fee_used,
        )
