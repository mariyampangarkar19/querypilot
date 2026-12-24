"""Errors the pipeline raises. The API layer turns them into HTTP responses."""


class QueryPilotError(Exception):
    """Base class for every expected failure."""


class StageNotImplemented(QueryPilotError):
    """Raised by scaffolding stubs until the stage is built."""

    def __init__(self, stage: str) -> None:
        super().__init__(f"The '{stage}' stage is not built yet.")
        self.stage = stage


class ValidationFailed(QueryPilotError):
    """The validator rejected the SQL (not a single SELECT, unknown table, ...)."""


class ExecutionFailed(QueryPilotError):
    """The target database returned an error or timed out."""


class ConnectionNotFound(QueryPilotError):
    """No connection with that id."""
