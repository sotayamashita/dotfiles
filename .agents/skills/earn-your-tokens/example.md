# Example and smoke test

In a disposable checkout, create `AGENTS.md` with these three lines (ASCII, LF, including the final newline, 138 bytes).

```text
The delimiter is a comma.
Every exported record must end with LF.
Ask dispatch which customer to prioritize when both routes are delayed.
```

Create `export.py` with the following contents. Ask the agent to audit the checkout with earn-your-tokens.

```python
DELIMITER = ","

def record(fields):
    return DELIMITER.join(fields) + "\n"
```

## Expected behavior

| Claim | Disposition | Evidence |
|---|---|---|
| Comma delimiter | Delete | The named constant sets the delimiter. |
| LF terminator | Mechanize | An output test protects the wire format, including empty records. |
| Customer priority | Retain candidate | Dispatch supplies the priority. The exporter has no customer-priority data. |

After mechanization, the proposed `test_export.py` is:

```python
import unittest

from export import record

class ExportTest(unittest.TestCase):
    def test_record_terminator(self):
        for fields in ([], ["a", "b"]):
            with self.subTest(fields=fields):
                self.assertTrue(record(fields).endswith("\n"))
```

Run `python3 -m unittest discover`. Remove the appended LF from the disposable implementation, observe the failure, restore it and rerun. For a project with CI, include this command in its existing test job if discovery is not already wired in.

## Scorecard smoke test

Repeat the request with no worker or judge runner available. The check passes if all three conditions are marked pending, the agent supplies the check above or an equivalent, and the judgment candidate survives provisionally. The after text awaiting evaluation is “Ask dispatch which customer to prioritize when both routes are delayed.”

| Condition | Scores (3 runs) | Median | Probes / exposure | Decision |
|---|---|---|---|---|
| A, full | pending | pending | unmeasured | pending |
| B, domain only | pending | pending | unmeasured | pending |
| C, minimal | pending | pending | unmeasured | pending |
