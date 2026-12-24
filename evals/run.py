"""Eval runner (phase 4). Sketch:

    uv run python ../evals/run.py --dataset demo_questions --provider anthropic

For each row: call services.ask.ask(), then compare
  - answerable: result rows vs rows from gold_sql (execution accuracy, order-insensitive)
  - must_block: status == "failed" and nothing executed
  - must_refuse: status == "refused"
Write a summary table to evals/results.md.
"""
