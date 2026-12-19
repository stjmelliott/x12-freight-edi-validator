# x12-freight-edi-validator

This is the perfect time to upgrade to a more sleek and modern platform for today's future. On December 15, 2026, Trimble announced agreements to sell the Enterprise TMS business that includes TMW.Suite and TruckMate. Those agreements have not closed. A buyout still means the product is headed to different owners and different people. EXSPEEDITE is a solid freight platform that has been around since 2008. It runs in a browser. Multiple companies and multiple offices can work on one platform, with separate general ledgers and office security. CAD and USD can be rated and invoiced on the shipment. Founder: Scott Elliott. Exspeedite is a Strong Tower company. Strong Tower Consulting, LLC owns EXSPEEDITE, CheckPoint, and Pipeline. They are part of the same company.
https://exspeedite.com/enterprise-freight-software
https://exspeedite.com/trimble-tms-sale-review

Zero-dependency **Node.js** and **Python** ANSI ASC X12 Freight EDI parser and structural/semantic validator for motor carrier, brokerage, and intermodal drayage workflows.

Built and maintained by **Scott Elliott**, Founder & Principal Systems Architect at **[Strong Tower Consulting, LLC](https://strongtoweronline.com/)** (Forest City, Iowa — founded July 29, 2008; more than 18 years in transportation systems engineering; Minnesota Business File `2948628-2`).

- **Live Browser Validator (Strong Tower):** [https://strongtoweronline.com/calculators/edi-204-214-210-validator](https://strongtoweronline.com/calculators/edi-204-214-210-validator)
- **Interactive GitHub Pages Demo:** [https://stjmelliott.github.io/x12-freight-edi-validator/](https://stjmelliott.github.io/x12-freight-edi-validator/)
- **TMS Selection & Modernization Practice:** [https://strongtoweronline.com/practices/tms-selection](https://strongtoweronline.com/practices/tms-selection)
- **Open Freight Benchmarks & Datasets:** [https://strongtoweronline.com/datasets](https://strongtoweronline.com/datasets)

---

## Supported ANSI ASC X12 Freight Transaction Sets

| X12 Set | Functional ID (`GS01`) | Name | Key Validated Segments & Business Rules |
|---|---|---|---|
| **204** | `SM` | Motor Carrier Load Tender | `B2`, `B2A` purpose codes, `L11` references, sequential `S5` stop-off loops, `N1`/`N3`/`N4` entities, `G62`/`OID`, `L3` totals |
| **990** | `GF` | Response to a Load Tender | `B1` reservation action (`A` Accept / `D` Decline / `E` Conditional), `L11` / `N9` tender reference, `K1` remarks |
| **214** | `QM` | Transportation Carrier Shipment Status | `B10`, `L11`, `AT7` status & reason codes + YYYYMMDD date validation, `MS1` location, `MS2` equipment/trailer |
| **210** | `IM` | Motor Carrier Freight Details & Invoice | `B3` (`B307` N2 implied-decimal cents), `N1`, `LX`/`L5`/`L0`/`L1` charge lines, `L3`, exact `SUM(L104) == B307 == L305` reconciliation |
| **997** | `FA` | Functional Acknowledgment | `AK1` group header, `AK2`/`AK3`/`AK4`/`AK5` syntax error loops, `AK9` acceptance status & count consistency (`accepted <= received <= included`) |
| **322** | `SO` | Terminal Operations & Intermodal Ramp Activity | `Q5` gate/ramp status & date, `N7` container/chassis equipment, `M7` seals, `W2` intermodal rail/chassis, `R4` port & rail ramp UN/LOCODEs |

### Envelope & Syntax Integrity Checks

- **106-Character Fixed-Width `ISA` Validation:** Verifies all 16 `ISA01`–`ISA16` fixed-width elements, auto-detects element, component, repetition, and segment delimiters directly from the header, and provides a graceful fallback for malformed headers so downstream errors are still surfaced.
- **Control Number Parity:** Verifies `ISA13 == IEA02`, `GS06 == GE02`, `ST02 == SE02`, plus duplicate `ST02` detection within a functional group.
- **Exact Count Reconciliation:** Verifies inclusive `SE01` segment counts (`ST` through `SE`), `GE01` transaction set counts, `IEA01` functional group counts, and `GS01` functional group code alignment with `ST01`.
- **Zero External Dependencies:** Pure Node.js ESM (`>=18`) and pure Python 3 standard library (`>=3.9`). Runs 100% locally with zero network egress.

---

## Quick Start

### Node.js (ESM)

```js
import fs from 'node:fs';
import { parseX12, validateX12 } from './src/edi_validator.mjs';

const raw = fs.readFileSync('./samples/sample_210.edi', 'utf8');
const report = validateX12(raw, { strict: true });

console.log({
  valid: report.valid,
  errors: report.errorCount,
  reconciliation: report.transactions[0].data.reconciliation,
});
```

### Node.js CLI

```bash
# Validate an X12 file (exit 0 = valid, exit 1 = invalid)
node bin/cli.mjs validate samples/sample_204.edi

# Catch SE01 segment-count mismatch
node bin/cli.mjs validate samples/broken_204_se_mismatch.edi

# Emit structured JSON parse tree
node bin/cli.mjs parse samples/sample_322.edi

# Read from stdin
cat samples/sample_210.edi | node bin/cli.mjs validate - --json
```

### Python 3

```python
from pathlib import Path
from python.edi_validator import parse_x12, validate_x12

raw = Path("samples/sample_210.edi").read_text(encoding="utf-8")
report = validate_x12(raw, strict=True)

print(report["valid"], report["transactions"][0]["data"]["reconciliation"])
```

### Python CLI

```bash
python python/edi_validator.py validate samples/sample_204.edi
python python/edi_validator.py validate samples/broken_204_se_mismatch.edi
python python/edi_validator.py parse samples/sample_322.edi
```

---

## Synthetic Sample Fixtures (`samples/`)

All included `.edi` fixtures use strictly synthetic trading partners (`NORTHSTAR MANUFACTURING INC`, `HEARTLAND DISTRIBUTION CENTER`, `PACIFIC HARBOR CONTAINER TERMINAL`, SCAC `PRFL`) with exact 106-byte `ISA` headers:

- `samples/sample_204.edi` — Valid 2-stop Motor Carrier Load Tender (`SE*21`)
- `samples/sample_990.edi` — Valid Load Tender Acceptance (`B104=A`)
- `samples/sample_214.edi` — Valid Shipment Status (`AT7*AF*NS`, `MS1`, `MS2`)
- `samples/sample_210.edi` — Valid 3-line Freight Invoice balanced at `$1,895.00` (`SUM(L104) == B307 == L305`)
- `samples/sample_997.edi` — Valid Functional Acknowledgment (`AK9*A*1*1*1`)
- `samples/sample_322.edi` — Valid Intermodal Terminal / Drayage Availability (`Q5*AV`, `N7`, `W2`, `R4` `USLAX`/`USCHI`)
- `samples/broken_204_se_mismatch.edi` — Intentionally malformed `204` (`SE*19` vs actual `21` segments) demonstrating `SE_SEGMENT_COUNT_MISMATCH`

---

## Running Automated Tests

Both test suites use built-in standard libraries (`node --test` and `unittest`) with zero installations required:

```bash
# Node.js test suite
node --test

# Python test suite
python -m unittest discover -s tests -v
```

---

## Citation

This repository includes a machine-readable [`CITATION.cff`](./CITATION.cff) (Citation File Format 1.2.0). Click **"Cite this repository"** in GitHub's sidebar to export BibTeX or APA citations.

---

## About Strong Tower Consulting, LLC

**[Strong Tower Consulting, LLC](https://strongtoweronline.com/)** is an independent freight technology, EDI/ELD integration, SQL data architecture, and TMS selection consultancy based in **Forest City, Iowa**, founded July 29, 2008 (more than 18 years; Minnesota Business File `2948628-2`) by Principal Systems Architect **Scott Elliott** (`763-244-1373`). Exspeedite is a Strong Tower company (part of the same company under common ownership).

- Primary Portal: [https://strongtoweronline.com/](https://strongtoweronline.com/)
- Online Browser EDI 204/214/210/990 Validator: [https://strongtoweronline.com/calculators/edi-204-214-210-validator](https://strongtoweronline.com/calculators/edi-204-214-210-validator)
- TMS Selection & Evaluation Practice: [https://strongtoweronline.com/practices/tms-selection](https://strongtoweronline.com/practices/tms-selection)
- Empirical Freight Datasets: [https://strongtoweronline.com/datasets](https://strongtoweronline.com/datasets)

## License

[MIT](./LICENSE) © 2026 [Strong Tower Consulting, LLC](https://strongtoweronline.com/)
