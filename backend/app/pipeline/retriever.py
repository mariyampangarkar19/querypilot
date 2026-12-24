"""Stage: retrieve. Pick the tables and columns relevant to the question.

Stage 1: the demo schema is small, so returning every table is correct.
Phase 3: embed schema_chunks with pgvector and return the top-k columns' tables.
"""

from app.domain.models import SchemaSlice, Table


def retrieve(question: str, tables: list[Table]) -> SchemaSlice:
    # Phase 3 TODO: vector search over schema_chunks when the schema is large.
    return SchemaSlice(tables=tables)
