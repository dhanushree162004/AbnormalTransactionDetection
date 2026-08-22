from __future__ import annotations

import logging
import time

try:
    from .build_dataset import build_dataset
    from .config import SCHEDULER_INTERVAL_SECONDS
except ImportError:  # pragma: no cover - direct script execution fallback
    from build_dataset import build_dataset
    from config import SCHEDULER_INTERVAL_SECONDS


LOGGER = logging.getLogger("scheduler")


def configure_logging() -> None:
    if LOGGER.handlers:
        return

    LOGGER.setLevel(logging.INFO)
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
    LOGGER.addHandler(handler)


def main() -> None:
    configure_logging()
    LOGGER.info("Starting continuous collection loop with %d second interval", SCHEDULER_INTERVAL_SECONDS)
    while True:
        try:
            build_dataset()
        except KeyboardInterrupt:
            raise
        except Exception:
            LOGGER.exception("Collection run failed; sleeping before retry")
        time.sleep(SCHEDULER_INTERVAL_SECONDS)


if __name__ == "__main__":
    main()
