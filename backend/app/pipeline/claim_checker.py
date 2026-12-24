"""Stage: check (phase 3). Label each sentence of the explanation.

  fact               - every number in it matches a value in the result rows
  interpretation     - a reading of the data with no new numbers
  unsupported_causal - "because", "caused", "due to" style claims the rows can't show
Numbers that do not match the rows force the sentence to unsupported.
"""
