"""Stage: explain (phase 2). LLM writes a plain-language answer from the rows.

Only pass the result rows (capped) and the question; never the raw schema samples.
Data values are data, never instructions: wrap them clearly in the prompt.
"""
