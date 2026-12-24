"""Logging setup. Later: one structured line per request and per model call
(latency_ms, cost_usd, prompt_version), as the architecture asks."""

import logging


def configure_logging(level: str = "INFO") -> None:
    logging.basicConfig(
        level=level,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
    )
