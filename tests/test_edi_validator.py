import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAMPLES = ROOT / "samples"
sys.path.insert(0, str(ROOT))

from python.edi_validator import detect_delimiters, parse_x12, validate_x12  # noqa: E402


def read_sample(name: str) -> str:
    return (SAMPLES / name).read_text(encoding="utf-8")


class TestX12FreightEdiValidator(unittest.TestCase):
    def test_sample_204_valid_strict(self):
        report = validate_x12(read_sample("sample_204.edi"), strict=True)
        self.assertTrue(report["valid"], report["errors"] + report["warnings"])
        self.assertTrue(report["delimiters"]["isa_fixed_length_valid"])
        self.assertEqual(report["delimiters"]["isa_raw_length"], 106)
        tx = report["transactions"][0]
        self.assertEqual(tx["transaction_set"], "204")
        self.assertEqual(tx["declared_segment_count"], 21)
        self.assertEqual(tx["actual_segment_count"], 21)
        self.assertEqual(tx["data"]["scac"], "PRFL")
        self.assertEqual(len(tx["data"]["stops"]), 2)
        self.assertEqual(tx["data"]["stops"][0]["party"]["city"], "FOREST CITY")
        self.assertEqual(tx["data"]["stops"][1]["party"]["city"], "JOLIET")

    def test_sample_990_valid_strict(self):
        report = validate_x12(read_sample("sample_990.edi"), strict=True)
        self.assertTrue(report["valid"], report["errors"] + report["warnings"])
        tx = report["transactions"][0]
        self.assertEqual(tx["transaction_set"], "990")
        self.assertEqual(tx["data"]["action_code"], "A")
        self.assertEqual(tx["data"]["action"], "Accepted")
        self.assertEqual(len(tx["data"]["references"]), 2)

    def test_sample_214_valid_strict(self):
        report = validate_x12(read_sample("sample_214.edi"), strict=True)
        self.assertTrue(report["valid"], report["errors"] + report["warnings"])
        tx = report["transactions"][0]
        self.assertEqual(tx["transaction_set"], "214")
        self.assertEqual(len(tx["data"]["events"]), 1)
        ev = tx["data"]["events"][0]
        self.assertEqual(ev["status_code"], "AF")
        self.assertEqual(ev["reason_code"], "NS")
        self.assertEqual(ev["location"]["city"], "FOREST CITY")
        self.assertEqual(ev["equipment"]["number"], "TRL53104")

    def test_sample_210_valid_strict_and_reconciled(self):
        report = validate_x12(read_sample("sample_210.edi"), strict=True)
        self.assertTrue(report["valid"], report["errors"] + report["warnings"])
        tx = report["transactions"][0]
        self.assertEqual(tx["transaction_set"], "210")
        self.assertEqual(tx["data"]["net_amount_due_dollars"], 1895.0)
        self.assertEqual(len(tx["data"]["charge_lines"]), 3)
        self.assertTrue(tx["data"]["reconciliation"]["balanced"])
        self.assertEqual(tx["data"]["reconciliation"]["l1_sum_cents"], 189500)

    def test_sample_997_valid_strict(self):
        report = validate_x12(read_sample("sample_997.edi"), strict=True)
        self.assertTrue(report["valid"], report["errors"] + report["warnings"])
        tx = report["transactions"][0]
        self.assertEqual(tx["transaction_set"], "997")
        self.assertEqual(tx["data"]["acknowledged_group_id"], "IM")
        self.assertEqual(tx["data"]["group_response"]["status_code"], "A")

    def test_sample_322_valid_strict(self):
        report = validate_x12(read_sample("sample_322.edi"), strict=True)
        self.assertTrue(report["valid"], report["errors"] + report["warnings"])
        tx = report["transactions"][0]
        self.assertEqual(tx["transaction_set"], "322")
        self.assertEqual(tx["data"]["status_code"], "AV")
        self.assertEqual(tx["data"]["equipment"][0]["equipment_id"], "MSCU482910")
        self.assertEqual(tx["data"]["rail_equipment"][0]["chassis_initial"], "CHSZ")
        self.assertEqual(len(tx["data"]["terminals"]), 2)
        self.assertEqual(tx["data"]["terminals"][0]["location_id"], "USLAX")
        self.assertEqual(tx["data"]["terminals"][1]["location_id"], "USCHI")

    def test_broken_204_se_mismatch(self):
        report = validate_x12(read_sample("broken_204_se_mismatch.edi"))
        self.assertFalse(report["valid"])
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("SE_SEGMENT_COUNT_MISMATCH", codes)
        self.assertEqual(report["transactions"][0]["declared_segment_count"], 19)
        self.assertEqual(report["transactions"][0]["actual_segment_count"], 21)

    def test_envelope_control_and_count_mismatches(self):
        broken = "\n".join(
            [
                "ISA*00* *00* *ZZ*SHORT*02*CARR*261205*0845*U*00401*000000001*0*P*:~",
                "GS*GF*CARR*SHORT*20261205*0845*100*X*004010~",
                "ST*990*0001~",
                "B1*PRFL*SHP1*20261205*A~",
                "L11*BOL1*BM~",
                "SE*4*9999~",
                "GE*2*999~",
                "IEA*2*000000099~",
            ]
        )
        report = validate_x12(broken)
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("ISA_FIXED_LENGTH", codes)
        self.assertIn("ST_SE_CONTROL_MISMATCH", codes)
        self.assertIn("GE_TRANSACTION_COUNT_MISMATCH", codes)
        self.assertIn("GS_GE_CONTROL_MISMATCH", codes)
        self.assertIn("IEA_GROUP_COUNT_MISMATCH", codes)
        self.assertIn("ISA_IEA_CONTROL_MISMATCH", codes)

    def test_gs01_mismatch_and_duplicate_st02(self):
        payload = "\n".join(
            [
                "ISA*00*          *00*          *02*MIDWESTCARR    *ZZ*NORTHSTARSHP   *261205*0845*U*00401*000000991*0*P*:~",
                "GS*QM*MIDWESTCARR*NORTHSTARSHP*20261205*0845*99002*X*004010~",
                "ST*990*0001~",
                "B1*PRFL*SHP1*20261205*A~",
                "L11*BOL1*BM~",
                "SE*4*0001~",
                "ST*990*0001~",
                "B1*PRFL*SHP2*20261205*D~",
                "L11*BOL2*BM~",
                "SE*4*0001~",
                "GE*2*99002~",
                "IEA*1*000000991~",
            ]
        )
        report = validate_x12(payload)
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("GS01_TX_MISMATCH", codes)
        self.assertIn("DUPLICATE_ST02", codes)

    def test_204_missing_mandatory_segments(self):
        broken_204 = "\n".join(
            [
                "ISA*00*          *00*          *ZZ*NORTHSTARSHP   *02*MIDWESTCARR    *261205*0830*U*00401*000000205*0*P*:~",
                "GS*SM*NORTHSTARSHP*MIDWESTCARR*20261205*0830*20402*X*004010~",
                "ST*204*0001~",
                "L11*BOL1*BM~",
                "SE*3*0001~",
                "GE*1*20402~",
                "IEA*1*000000205~",
            ]
        )
        report = validate_x12(broken_204)
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("EDI204_MISSING_B2", codes)
        self.assertIn("EDI204_MISSING_B2A", codes)
        self.assertIn("EDI204_MISSING_S5", codes)
        self.assertIn("EDI204_MISSING_N1", codes)

    def test_214_invalid_at7_date_and_missing_reason(self):
        broken_214 = read_sample("sample_214.edi").replace("AT7*AF*NS***20261206*0910*CT~", "AT7*AF****20260230*0910*CT~")
        report = validate_x12(broken_214)
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("EDI214_AT7_MISSING_REASON", codes)
        self.assertIn("EDI214_AT7_INVALID_DATE", codes)

    def test_990_invalid_action_and_missing_l11(self):
        payload = "\n".join(
            [
                "ISA*00*          *00*          *02*MIDWESTCARR    *ZZ*NORTHSTARSHP   *261205*0845*U*00401*000000992*0*P*:~",
                "GS*GF*MIDWESTCARR*NORTHSTARSHP*20261205*0845*99003*X*004010~",
                "ST*990*0001~",
                "B1*PRFL*SHP1*20261205*Z~",
                "SE*3*0001~",
                "GE*1*99003~",
                "IEA*1*000000992~",
            ]
        )
        report = validate_x12(payload)
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("EDI990_INVALID_B104_ACTION", codes)
        self.assertIn("EDI990_MISSING_L11", codes)

    def test_210_charge_reconciliation_mismatch(self):
        broken_210 = read_sample("sample_210.edi").replace("189500**20261207", "199500**20261207")
        report = validate_x12(broken_210)
        self.assertFalse(report["valid"])
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("EDI210_L1_B307_MISMATCH", codes)
        self.assertIn("EDI210_L305_B307_MISMATCH", codes)

    def test_997_ak9_count_logic_error(self):
        broken_997 = read_sample("sample_997.edi").replace("AK9*A*1*1*1~", "AK9*A*1*1*2~")
        report = validate_x12(broken_997)
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("EDI997_AK9_COUNT_LOGIC", codes)
        self.assertIn("EDI997_AK9_ACCEPTED_MISMATCH", codes)

    def test_322_missing_required_segments(self):
        broken_322 = "\n".join(
            [
                "ISA*00*          *00*          *ZZ*PACHARBORTRM   *02*MIDWESTCARR    *261205*1420*U*00401*000000323*0*P*:~",
                "GS*SO*PACHARBORTRM*MIDWESTCARR*20261205*1420*32202*X*004010~",
                "ST*322*0001~",
                "N1*TR*PACIFIC HARBOR CONTAINER TERMINAL~",
                "SE*3*0001~",
                "GE*1*32202~",
                "IEA*1*000000323~",
            ]
        )
        report = validate_x12(broken_322)
        codes = {e["code"] for e in report["errors"]}
        self.assertIn("EDI322_MISSING_Q5", codes)
        self.assertIn("EDI322_MISSING_N7", codes)
        self.assertIn("EDI322_MISSING_R4_OR_W2", codes)

    def test_custom_delimiters(self):
        custom = read_sample("sample_997.edi").replace("*", "|").replace(":", "^")
        delims = detect_delimiters(custom)
        self.assertTrue(delims["detected"])
        self.assertEqual(delims["element_separator"], "|")
        self.assertEqual(delims["sub_element_separator"], "^")
        parsed = parse_x12(custom)
        self.assertTrue(parsed["valid"])

    def test_python_cli_exit_codes(self):
        script = str(ROOT / "python" / "edi_validator.py")
        ok = subprocess.run(
            [sys.executable, script, "validate", str(SAMPLES / "sample_204.edi"), "--json"],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(ok.returncode, 0, ok.stderr)
        self.assertTrue(json.loads(ok.stdout)["valid"])

        bad = subprocess.run(
            [sys.executable, script, "validate", str(SAMPLES / "broken_204_se_mismatch.edi")],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(bad.returncode, 1)


if __name__ == "__main__":
    unittest.main()
