#!/usr/bin/env python3
"""
ANSI ASC X12 Freight EDI Parser & Validator (Zero-Dependency Python 3.9+)

Supported Freight Transaction Sets:
  - 204: Motor Carrier Load Tender (SM)
  - 990: Response to a Load Tender (GF)
  - 214: Transportation Carrier Shipment Status Message (QM)
  - 210: Motor Carrier Freight Details and Invoice (IM)
  - 997: Functional Acknowledgment (FA)
  - 322: Terminal Operations and Intermodal Ramp Activity (SO)

Authored by Strong Tower Consulting, LLC (https://strongtoweronline.com/)
Forest City, Iowa | Founded July 29, 2008 | MIT License
"""

from __future__ import annotations

import argparse
import datetime as _dt
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

VERSION = "1.0.0"

CODE_TABLES: Dict[str, Dict[str, str]] = {
    "functional_group_by_tx": {
        "204": "SM",
        "990": "GF",
        "214": "QM",
        "210": "IM",
        "997": "FA",
        "322": "SO",
    },
    "transaction_names": {
        "204": "Motor Carrier Load Tender",
        "990": "Response to a Load Tender",
        "214": "Transportation Carrier Shipment Status Message",
        "210": "Motor Carrier Freight Details and Invoice",
        "997": "Functional Acknowledgment",
        "322": "Terminal Operations and Intermodal Ramp Activity",
    },
    "b2a_purpose_codes": {
        "00": "Original",
        "01": "Cancellation",
        "04": "Change",
        "05": "Replace",
        "06": "Confirmation",
    },
    "b1_action_codes": {
        "A": "Accepted",
        "D": "Declined",
        "E": "Conditional / Accepted with Changes",
    },
    "s5_stop_reason_codes": {
        "CL": "Complete Load",
        "CU": "Complete Unload",
        "LD": "Load",
        "UL": "Unload",
        "PL": "Part Load",
        "PU": "Part Unload",
        "DT": "Drop Trailer",
        "PT": "Pick Up Trailer",
        "RT": "Retrieve Trailer",
        "ST": "Stop Off",
    },
    "at7_status_codes": {
        "AA": "Pick-Up Appointment Date/Time",
        "AB": "Delivery Appointment Date/Time",
        "AF": "Carrier Departed Pick-Up Location with Shipment",
        "AG": "Estimated Delivery",
        "AH": "Attempted Delivery",
        "AI": "Shipment Has Been Reconsigned",
        "AJ": "Tendered for Delivery",
        "AL": "Loaded on Rail Car",
        "AM": "Loaded on Truck",
        "AR": "Rail Arrival at Destination Intermodal Ramp",
        "AV": "Available for Delivery",
        "CA": "Shipment Cancelled",
        "CD": "Carrier Departed Delivery Location",
        "CP": "Completed Loading at Pick-Up Location",
        "D1": "Completed Unloading at Delivery Location",
        "I1": "In-Gate",
        "J1": "Delivered to Connecting Line",
        "K1": "Arrived at Customs",
        "L1": "Loading",
        "OA": "Out-Gate",
        "P1": "Departed Terminal Location",
        "PR": "U.S. Customs Hold at In-Bond Location",
        "RL": "Rail Departure from Origin Intermodal Ramp",
        "SD": "Shipment Delayed",
        "X1": "Arrived at Delivery Location",
        "X2": "Estimated Date/Time of Arrival at Consignee",
        "X3": "Arrived at Pick-Up Location",
        "X4": "Arrived at Terminal Location",
        "X5": "Arrived at Delivery Location Loading Dock",
        "X6": "En Route to Delivery Location",
        "X8": "Arrived at Pick-Up Location Loading Dock",
    },
    "at7_reason_codes": {
        "NS": "Normal Status",
        "NA": "Normal Appointment",
        "A1": "Missed Delivery",
        "A2": "Incorrect Address",
        "A3": "Indirect Delivery",
        "A5": "Unable to Locate",
        "A6": "Address Corrected - Delivery Attempted",
        "AD": "Customer Requested Future Delivery",
        "AF": "Carrier Departed Pick-Up Location",
        "AG": "Consignee Related",
        "AH": "Driver Related",
        "AI": "Mechanical Breakdown",
        "AJ": "Other Carrier Related",
        "AL": "Previous Stop",
        "AN": "Holiday - Closed",
        "AO": "Weather or Natural Disaster Related",
        "AQ": "Recipient Unavailable - Delivery Delayed",
        "AS": "Hold Due to Customs Documentation Problems",
        "AW": "Past Cut-Off Time",
        "AY": "Missed Pick-Up",
        "B1": "Consignee Closed",
        "B5": "Held for Payment",
        "BB": "Held per Shipper",
        "BC": "Missing Documents",
        "BD": "Border Clearance",
        "BF": "Carrier Keying Error",
        "BG": "Other",
        "BN": "Equipment Failure",
        "BO": "Railroad Failed to Meet Schedule",
        "BP": "Shipment Hold",
        "BQ": "Shipment Overweight",
        "D1": "Carrier Dispatch Error",
        "D2": "Driver Not Available",
    },
    "ak9_status_codes": {
        "A": "Accepted",
        "E": "Accepted, But Errors Were Noted",
        "M": "Rejected, Message Authentication Code (MAC) Failed",
        "P": "Partially Accepted, At Least One Transaction Set Was Rejected",
        "R": "Rejected",
        "W": "Rejected, Assurance Failed Validity Tests",
        "X": "Rejected, Content After Decryption Could Not Be Analyzed",
    },
    "ak5_status_codes": {
        "A": "Accepted",
        "E": "Accepted But Errors Were Noted",
        "M": "Rejected, Message Authentication Code (MAC) Failed",
        "R": "Rejected",
        "W": "Rejected, Assurance Failed Validity Tests",
        "X": "Rejected, Content After Decryption Could Not Be Analyzed",
    },
    "q5_status_codes": {
        "I": "In-Gate (Container/Trailer Arrived at Terminal)",
        "OA": "Out-Gate (Container/Trailer Departed Terminal)",
        "AR": "Arrived at Intermodal Terminal / Ramp",
        "AV": "Available for Pick-Up / Drayage",
        "RL": "Rail Departure / Placed on Rail",
        "UR": "Unloaded from Rail Car",
        "AL": "Loaded on Rail Car",
        "VA": "Vessel Arrival",
        "VD": "Vessel Departure",
        "UV": "Unloaded from Vessel",
        "AE": "Loaded on Vessel",
        "CD": "Customs Released",
        "CT": "Customs Hold",
        "NF": "Free Time Expiration / Last Free Day Notice",
        "P": "Picked Up by Motor Carrier",
        "D": "Delivered / Grounded",
        "E": "Empty Container Returned",
    },
    "r4_function_codes": {
        "L": "Port of Loading",
        "D": "Port of Discharge",
        "R": "Place of Receipt",
        "E": "Place of Delivery",
        "Y": "Container Yard / Rail Ramp",
        "M": "Port of Transshipment",
        "I": "Interim Point / Terminal",
        "5": "Intermodal Ramp / Rail Terminal",
    },
    "entity_codes": {
        "SH": "Shipper",
        "CN": "Consignee",
        "BT": "Bill-To Party",
        "CA": "Carrier",
        "SF": "Ship From",
        "ST": "Ship To",
        "BY": "Buying Party",
        "SE": "Selling Party",
        "PF": "Party to Receive Freight Bill",
        "VN": "Vendor",
        "TR": "Terminal",
        "RI": "Railroad / Intermodal Carrier",
    },
}

ISA_FIXED_LENGTHS = (2, 10, 2, 10, 2, 15, 2, 15, 6, 4, 1, 5, 9, 1, 1, 1)


def _el(elements: List[str], idx: int) -> str:
    return elements[idx] if idx < len(elements) else ""


def _make_issue(
    severity: str,
    code: str,
    message: str,
    *,
    segment_index: Optional[int] = None,
    segment_id: Optional[str] = None,
    transaction_set: Optional[str] = None,
    control_number: Optional[str] = None,
) -> Dict[str, Any]:
    return {
        "severity": severity,
        "code": code,
        "message": message,
        "segment_index": segment_index,
        "segment_id": segment_id,
        "transaction_set": transaction_set,
        "control_number": control_number,
    }


def _parse_n2_cents(value: Optional[str]) -> Optional[int]:
    if value is None:
        return None
    trimmed = str(value).strip()
    if not trimmed:
        return None
    if re.fullmatch(r"[+-]?\d+", trimmed):
        return int(trimmed)
    if re.fullmatch(r"[+-]?\d+\.\d+", trimmed):
        return round(float(trimmed) * 100)
    return None


def _cents_to_dollars(cents: Optional[int]) -> Optional[float]:
    if cents is None:
        return None
    return round(cents / 100.0, 2)


def _is_valid_date8(val: str) -> bool:
    if not val or not re.fullmatch(r"\d{8}", val):
        return False
    year, month, day = int(val[0:4]), int(val[4:6]), int(val[6:8])
    if not (1970 <= year <= 2100):
        return False
    try:
        _dt.date(year, month, day)
        return True
    except ValueError:
        return False


def _parse_float(val: str) -> Optional[float]:
    t = val.strip()
    if not t:
        return None
    try:
        return float(t)
    except ValueError:
        return None


def detect_delimiters(raw: str) -> Dict[str, Any]:
    """Auto-detect ANSI X12 delimiters from the 106-character ISA interchange header."""
    default = {
        "detected": False,
        "element_separator": "*",
        "sub_element_separator": ":",
        "repetition_separator": "^",
        "segment_terminator": "~",
        "isa_fixed_length_valid": False,
        "isa_raw_length": 0,
    }
    if not isinstance(raw, str):
        return default

    cleaned = raw.lstrip("\ufeff").lstrip(" \t\r\n")
    if not cleaned.startswith("ISA") or len(cleaned) < 4:
        return default

    el_sep = cleaned[3]

    if len(cleaned) >= 106:
        candidate_isa = cleaned[:105]
        parts = candidate_isa.split(el_sep)
        candidate_term = cleaned[105]
        if (
            len(parts) == 17
            and parts[0] == "ISA"
            and len(parts[16]) == 1
            and candidate_term != el_sep
            and not candidate_term.isalnum()
        ):
            return {
                "detected": True,
                "element_separator": el_sep,
                "sub_element_separator": cleaned[104],
                "repetition_separator": cleaned[82],
                "segment_terminator": candidate_term,
                "isa_fixed_length_valid": True,
                "isa_raw_length": 106,
            }

    # Fallback for non-padded ISA headers
    sep_count = 0
    pos = 3
    last_sep = -1
    while pos < len(cleaned) and sep_count < 16:
        if cleaned[pos] == el_sep:
            sep_count += 1
            last_sep = pos
        pos += 1

    if sep_count == 16 and last_sep + 2 < len(cleaned):
        sub_sep = cleaned[last_sep + 1]
        seg_term = cleaned[last_sep + 2]
        isa_len = last_sep + 3
        parts = cleaned[: last_sep + 2].split(el_sep)
        return {
            "detected": True,
            "element_separator": el_sep,
            "sub_element_separator": sub_sep,
            "repetition_separator": parts[11] if len(parts) > 11 else "^",
            "segment_terminator": seg_term,
            "isa_fixed_length_valid": isa_len == 106,
            "isa_raw_length": isa_len,
        }

    return {
        "detected": False,
        "element_separator": el_sep,
        "sub_element_separator": ":",
        "repetition_separator": "^",
        "segment_terminator": "~" if "~" in cleaned else "\n",
        "isa_fixed_length_valid": False,
        "isa_raw_length": 0,
    }


def _split_segments(raw: str, delimiters: Dict[str, Any]) -> List[Dict[str, Any]]:
    cleaned = raw.lstrip("\ufeff")
    seg_term = delimiters["segment_terminator"]
    el_sep = delimiters["element_separator"]

    if seg_term in ("\n", "\r"):
        raw_segs = re.split(r"\r\n|\n|\r", cleaned)
    else:
        raw_segs = cleaned.split(seg_term)

    segments: List[Dict[str, Any]] = []
    for raw_line in raw_segs:
        line = raw_line.strip("\r\n")
        if not line:
            continue
        elements = line.split(el_sep)
        seg_id = elements[0].strip()
        if not seg_id:
            continue
        segments.append(
            {
                "index": len(segments) + 1,
                "id": seg_id,
                "elements": elements,
                "raw": line,
            }
        )
    return segments


def _validate_isa_header(
    seg: Dict[str, Any], delimiters: Dict[str, Any], issues: List[Dict[str, Any]]
) -> Dict[str, Any]:
    els = seg["elements"]
    elem_count = len(els) - 1
    if elem_count != 16:
        issues.append(
            _make_issue(
                "error",
                "ISA_ELEMENT_COUNT",
                f"ISA header must have exactly 16 data elements (found {elem_count}).",
                segment_index=seg["index"],
                segment_id="ISA",
            )
        )

    raw_with_term_len = len(seg["raw"]) + 1
    if not delimiters["isa_fixed_length_valid"] or raw_with_term_len != 106:
        issues.append(
            _make_issue(
                "error",
                "ISA_FIXED_LENGTH",
                f"ISA interchange header must be exactly 106 characters including segment terminator (found {raw_with_term_len}).",
                segment_index=seg["index"],
                segment_id="ISA",
            )
        )

    if elem_count == 16:
        for i, expected in enumerate(ISA_FIXED_LENGTHS):
            actual = len(els[i + 1])
            if actual != expected:
                issues.append(
                    _make_issue(
                        "error",
                        "ISA_ELEMENT_WIDTH",
                        f'ISA{i + 1:02d} must be fixed width {expected} characters (found {actual}: "{els[i + 1]}").',
                        segment_index=seg["index"],
                        segment_id="ISA",
                    )
                )
        if not re.fullmatch(r"\d{6}", els[9]):
            issues.append(
                _make_issue(
                    "error",
                    "ISA_INVALID_DATE",
                    f'ISA09 interchange date must be YYMMDD (found "{els[9]}").',
                    segment_index=seg["index"],
                    segment_id="ISA",
                )
            )
        if not re.fullmatch(r"\d{4}", els[10]):
            issues.append(
                _make_issue(
                    "error",
                    "ISA_INVALID_TIME",
                    f'ISA10 interchange time must be HHMM (found "{els[10]}").',
                    segment_index=seg["index"],
                    segment_id="ISA",
                )
            )
        if not re.fullmatch(r"\d{9}", els[13]):
            issues.append(
                _make_issue(
                    "error",
                    "ISA_INVALID_CONTROL_NUMBER",
                    f'ISA13 interchange control number must be 9 numeric digits (found "{els[13]}").',
                    segment_index=seg["index"],
                    segment_id="ISA",
                )
            )
        if els[15] not in ("P", "T", "I"):
            issues.append(
                _make_issue(
                    "warning",
                    "ISA_USAGE_INDICATOR",
                    f'ISA15 usage indicator is usually P, T, or I (found "{els[15]}").',
                    segment_index=seg["index"],
                    segment_id="ISA",
                )
            )

    return {
        "authorization_qualifier": _el(els, 1).strip(),
        "security_qualifier": _el(els, 3).strip(),
        "sender_qualifier": _el(els, 5).strip(),
        "sender_id": _el(els, 6).strip(),
        "receiver_qualifier": _el(els, 7).strip(),
        "receiver_id": _el(els, 8).strip(),
        "date": _el(els, 9).strip(),
        "time": _el(els, 10).strip(),
        "repetition_separator": _el(els, 11),
        "version": _el(els, 12).strip(),
        "control_number": _el(els, 13).strip(),
        "ack_requested": _el(els, 14).strip(),
        "usage_indicator": _el(els, 15).strip(),
        "sub_element_separator": _el(els, 16),
    }


def _parse_parties(segments: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    parties: List[Dict[str, Any]] = []
    current: Optional[Dict[str, Any]] = None
    for seg in segments:
        sid = seg["id"]
        els = seg["elements"]
        if sid == "N1":
            code = _el(els, 1).strip()
            current = {
                "entity_code": code,
                "entity_role": CODE_TABLES["entity_codes"].get(code, code),
                "name": _el(els, 2).strip(),
                "id_qualifier": _el(els, 3).strip() or None,
                "id_code": _el(els, 4).strip() or None,
                "address": [],
                "city": None,
                "state": None,
                "postal_code": None,
                "country": None,
                "segment_index": seg["index"],
            }
            parties.append(current)
        elif sid == "N3" and current is not None:
            if _el(els, 1).strip():
                current["address"].append(_el(els, 1).strip())
            if _el(els, 2).strip():
                current["address"].append(_el(els, 2).strip())
        elif sid == "N4" and current is not None:
            current["city"] = _el(els, 1).strip() or None
            current["state"] = _el(els, 2).strip() or None
            current["postal_code"] = _el(els, 3).strip() or None
            current["country"] = _el(els, 4).strip() or None
        elif sid in ("S5", "LX", "L3", "SE", "B2", "B10", "B3", "Q5"):
            current = None
    return parties


def _validate_204(tx: Dict[str, Any], issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    segs = tx["segments"]
    ctrl = tx["control_number"]
    b2 = next((s for s in segs if s["id"] == "B2"), None)
    b2a = next((s for s in segs if s["id"] == "B2A"), None)
    l11s = [s for s in segs if s["id"] == "L11"]
    l3 = next((s for s in segs if s["id"] == "L3"), None)

    if b2 is None:
        issues.append(_make_issue("error", "EDI204_MISSING_B2", "EDI 204 requires mandatory B2 segment.", transaction_set="204", control_number=ctrl))
    else:
        if not _el(b2["elements"], 2).strip():
            issues.append(_make_issue("error", "EDI204_MISSING_SCAC", "EDI 204 B202 (SCAC) is required.", segment_index=b2["index"], segment_id="B2", transaction_set="204", control_number=ctrl))
        if not _el(b2["elements"], 4).strip():
            issues.append(_make_issue("error", "EDI204_MISSING_SHIPMENT_ID", "EDI 204 B204 (Shipment ID) is required.", segment_index=b2["index"], segment_id="B2", transaction_set="204", control_number=ctrl))
        if not _el(b2["elements"], 6).strip():
            issues.append(_make_issue("warning", "EDI204_MISSING_PAYMENT_METHOD", "EDI 204 B206 (Payment Method) is missing.", segment_index=b2["index"], segment_id="B2", transaction_set="204", control_number=ctrl))

    purpose_code: Optional[str] = None
    if b2a is None:
        issues.append(_make_issue("error", "EDI204_MISSING_B2A", "EDI 204 requires mandatory B2A (Set Purpose) segment.", transaction_set="204", control_number=ctrl))
    else:
        purpose_code = _el(b2a["elements"], 1).strip()
        if purpose_code not in CODE_TABLES["b2a_purpose_codes"]:
            issues.append(_make_issue("error", "EDI204_INVALID_B2A01", f'EDI 204 B2A01 purpose code "{purpose_code}" is invalid.', segment_index=b2a["index"], segment_id="B2A", transaction_set="204", control_number=ctrl))

    if not l11s:
        issues.append(_make_issue("warning", "EDI204_MISSING_L11", "EDI 204 contains no L11 reference numbers.", transaction_set="204", control_number=ctrl))
    else:
        for l11 in l11s:
            if not _el(l11["elements"], 1).strip() or not _el(l11["elements"], 2).strip():
                issues.append(_make_issue("error", "EDI204_INCOMPLETE_L11", "EDI 204 L11 requires L1101 and L1102.", segment_index=l11["index"], segment_id="L11", transaction_set="204", control_number=ctrl))

    stops: List[Dict[str, Any]] = []
    current_stop: Optional[Dict[str, Any]] = None
    current_party: Optional[Dict[str, Any]] = None
    for seg in segs:
        sid, els = seg["id"], seg["elements"]
        if sid == "S5":
            reason = _el(els, 2).strip()
            current_stop = {
                "stop_sequence": _el(els, 1).strip(),
                "stop_reason_code": reason,
                "stop_reason": CODE_TABLES["s5_stop_reason_codes"].get(reason, reason),
                "weight": _parse_float(_el(els, 3)),
                "weight_unit": _el(els, 4).strip() or None,
                "units_shipped": _parse_float(_el(els, 5)),
                "unit_code": _el(els, 6).strip() or None,
                "dates": [],
                "party": None,
                "orders": [],
                "segment_index": seg["index"],
            }
            stops.append(current_stop)
            current_party = None
        elif sid in ("L3", "SE"):
            current_stop = None
            current_party = None
        elif current_stop is not None:
            if sid == "G62":
                current_stop["dates"].append(
                    {
                        "qualifier": _el(els, 1).strip(),
                        "date": _el(els, 2).strip(),
                        "time_qualifier": _el(els, 3).strip() or None,
                        "time": _el(els, 4).strip() or None,
                    }
                )
            elif sid == "N1":
                current_party = {
                    "entity_code": _el(els, 1).strip(),
                    "name": _el(els, 2).strip(),
                    "address": [],
                    "city": None,
                    "state": None,
                    "postal_code": None,
                }
                current_stop["party"] = current_party
            elif sid == "N3" and current_party is not None:
                if _el(els, 1).strip():
                    current_party["address"].append(_el(els, 1).strip())
            elif sid == "N4" and current_party is not None:
                current_party["city"] = _el(els, 1).strip() or None
                current_party["state"] = _el(els, 2).strip() or None
                current_party["postal_code"] = _el(els, 3).strip() or None
            elif sid == "OID":
                current_stop["orders"].append(
                    {
                        "order_id": _el(els, 1).strip(),
                        "purchase_order": _el(els, 2).strip() or None,
                        "quantity": _parse_float(_el(els, 5)),
                        "weight": _parse_float(_el(els, 7)),
                    }
                )

    if not stops:
        issues.append(_make_issue("error", "EDI204_MISSING_S5", "EDI 204 requires at least one S5 (Stop-Off Details) loop.", transaction_set="204", control_number=ctrl))
    elif len(stops) < 2 and purpose_code != "01":
        issues.append(_make_issue("warning", "EDI204_SINGLE_STOP", "EDI 204 load tender normally contains at least 2 S5 stops.", transaction_set="204", control_number=ctrl))

    seen_seq = set()
    for idx, st in enumerate(stops):
        seq_str = st["stop_sequence"]
        if not re.fullmatch(r"\d+", seq_str) or int(seq_str) < 1:
            issues.append(_make_issue("error", "EDI204_INVALID_S501", f'S501 stop sequence must be a positive integer (found "{seq_str}").', segment_index=st["segment_index"], segment_id="S5", transaction_set="204", control_number=ctrl))
        else:
            seq_num = int(seq_str)
            if seq_num in seen_seq:
                issues.append(_make_issue("error", "EDI204_DUPLICATE_S501", f"Duplicate S501 stop sequence {seq_num}.", segment_index=st["segment_index"], segment_id="S5", transaction_set="204", control_number=ctrl))
            seen_seq.add(seq_num)
            if seq_num != idx + 1:
                issues.append(_make_issue("warning", "EDI204_NONSEQUENTIAL_S501", f"S501 stop sequence expected {idx + 1} but found {seq_num}.", segment_index=st["segment_index"], segment_id="S5", transaction_set="204", control_number=ctrl))
        if not st["stop_reason_code"]:
            issues.append(_make_issue("error", "EDI204_MISSING_S502", f"S5 stop #{seq_str or idx + 1} is missing S502 stop reason code.", segment_index=st["segment_index"], segment_id="S5", transaction_set="204", control_number=ctrl))
        if not st["party"] or not st["party"]["name"]:
            issues.append(_make_issue("warning", "EDI204_STOP_MISSING_N1", f"S5 stop #{seq_str or idx + 1} has no N1 facility name.", segment_index=st["segment_index"], segment_id="S5", transaction_set="204", control_number=ctrl))
        elif not st["party"]["city"] or not st["party"]["state"]:
            issues.append(_make_issue("warning", "EDI204_STOP_MISSING_N4", f"S5 stop #{seq_str or idx + 1} is missing N4 city/state.", segment_index=st["segment_index"], segment_id="S5", transaction_set="204", control_number=ctrl))

    parties = _parse_parties(segs)
    if not parties:
        issues.append(_make_issue("error", "EDI204_MISSING_N1", "EDI 204 requires N1 entity identification.", transaction_set="204", control_number=ctrl))

    totals = None
    if l3 is None:
        issues.append(_make_issue("warning", "EDI204_MISSING_L3", "EDI 204 is missing L3 summary segment.", transaction_set="204", control_number=ctrl))
    else:
        raw_wt = _el(l3["elements"], 1).strip()
        wt = _parse_float(raw_wt)
        if raw_wt and wt is None:
            issues.append(_make_issue("error", "EDI204_INVALID_L301", f'L301 total weight is not numeric ("{raw_wt}").', segment_index=l3["index"], segment_id="L3", transaction_set="204", control_number=ctrl))
        totals = {
            "weight": wt,
            "weight_qualifier": _el(l3["elements"], 2).strip() or None,
            "freight_rate": _parse_float(_el(l3["elements"], 3)),
            "rate_qualifier": _el(l3["elements"], 4).strip() or None,
            "charge": _parse_float(_el(l3["elements"], 5)),
            "lading_quantity": _parse_float(_el(l3["elements"], 11)),
        }

    return {
        "scac": _el(b2["elements"], 2).strip() if b2 else None,
        "shipment_id": _el(b2["elements"], 4).strip() if b2 else None,
        "payment_method": _el(b2["elements"], 6).strip() if b2 else None,
        "purpose_code": purpose_code,
        "purpose": CODE_TABLES["b2a_purpose_codes"].get(purpose_code or "", purpose_code),
        "references": [{"id": _el(s["elements"], 1).strip(), "qualifier": _el(s["elements"], 2).strip(), "description": _el(s["elements"], 3).strip() or None} for s in l11s],
        "parties": parties,
        "stops": stops,
        "totals": totals,
    }


def _validate_990(tx: Dict[str, Any], issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    segs = tx["segments"]
    ctrl = tx["control_number"]
    b1 = next((s for s in segs if s["id"] == "B1"), None)
    l11s = [s for s in segs if s["id"] == "L11"]
    n9s = [s for s in segs if s["id"] == "N9"]
    k1s = [s for s in segs if s["id"] == "K1"]

    action_code: Optional[str] = None
    if b1 is None:
        issues.append(_make_issue("error", "EDI990_MISSING_B1", "EDI 990 requires mandatory B1 segment.", transaction_set="990", control_number=ctrl))
    else:
        if not _el(b1["elements"], 1).strip():
            issues.append(_make_issue("error", "EDI990_MISSING_SCAC", "EDI 990 B101 (Carrier SCAC) is required.", segment_index=b1["index"], segment_id="B1", transaction_set="990", control_number=ctrl))
        if not _el(b1["elements"], 2).strip():
            issues.append(_make_issue("error", "EDI990_MISSING_SHIPMENT_ID", "EDI 990 B102 (Shipment ID) is required.", segment_index=b1["index"], segment_id="B1", transaction_set="990", control_number=ctrl))
        b103 = _el(b1["elements"], 3).strip()
        if b103 and not _is_valid_date8(b103):
            issues.append(_make_issue("error", "EDI990_INVALID_B103_DATE", f'EDI 990 B103 date must be YYYYMMDD (found "{b103}").', segment_index=b1["index"], segment_id="B1", transaction_set="990", control_number=ctrl))
        action_code = _el(b1["elements"], 4).strip()
        if action_code not in ("A", "D", "E"):
            issues.append(_make_issue("error", "EDI990_INVALID_B104_ACTION", f'EDI 990 B104 action code must be A, D, or E (found "{action_code}").', segment_index=b1["index"], segment_id="B1", transaction_set="990", control_number=ctrl))

    if not l11s and not n9s:
        issues.append(_make_issue("error", "EDI990_MISSING_L11", "EDI 990 requires an L11 (or N9) reference segment.", transaction_set="990", control_number=ctrl))
    else:
        for l11 in l11s:
            if not _el(l11["elements"], 1).strip() or not _el(l11["elements"], 2).strip():
                issues.append(_make_issue("error", "EDI990_INCOMPLETE_L11", "EDI 990 L11 requires L1101 and L1102.", segment_index=l11["index"], segment_id="L11", transaction_set="990", control_number=ctrl))

    return {
        "scac": _el(b1["elements"], 1).strip() if b1 else None,
        "shipment_id": _el(b1["elements"], 2).strip() if b1 else None,
        "date": (_el(b1["elements"], 3).strip() or None) if b1 else None,
        "action_code": action_code,
        "action": CODE_TABLES["b1_action_codes"].get(action_code or "", action_code),
        "references": [
            {"segment": "L11", "id": _el(s["elements"], 1).strip(), "qualifier": _el(s["elements"], 2).strip()}
            for s in l11s
        ]
        + [
            {"segment": "N9", "qualifier": _el(s["elements"], 1).strip(), "id": _el(s["elements"], 2).strip()}
            for s in n9s
        ],
        "remarks": [" ".join(p for p in (_el(s["elements"], 1).strip(), _el(s["elements"], 2).strip()) if p) for s in k1s],
    }


def _validate_214(tx: Dict[str, Any], issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    segs = tx["segments"]
    ctrl = tx["control_number"]
    b10 = next((s for s in segs if s["id"] == "B10"), None)
    l11s = [s for s in segs if s["id"] == "L11"]
    at7s = [s for s in segs if s["id"] == "AT7"]
    ms1s = [s for s in segs if s["id"] == "MS1"]
    ms2s = [s for s in segs if s["id"] == "MS2"]

    if b10 is None:
        issues.append(_make_issue("error", "EDI214_MISSING_B10", "EDI 214 requires mandatory B10 segment.", transaction_set="214", control_number=ctrl))
    else:
        if not _el(b10["elements"], 1).strip():
            issues.append(_make_issue("error", "EDI214_MISSING_REF_ID", "EDI 214 B1001 (Reference ID) is required.", segment_index=b10["index"], segment_id="B10", transaction_set="214", control_number=ctrl))
        if not _el(b10["elements"], 2).strip():
            issues.append(_make_issue("error", "EDI214_MISSING_SHIPMENT_ID", "EDI 214 B1002 (Shipment ID) is required.", segment_index=b10["index"], segment_id="B10", transaction_set="214", control_number=ctrl))
        if not _el(b10["elements"], 3).strip():
            issues.append(_make_issue("error", "EDI214_MISSING_SCAC", "EDI 214 B1003 (SCAC) is required.", segment_index=b10["index"], segment_id="B10", transaction_set="214", control_number=ctrl))

    if not l11s:
        issues.append(_make_issue("warning", "EDI214_MISSING_L11", "EDI 214 has no L11 reference numbers.", transaction_set="214", control_number=ctrl))
    if not at7s:
        issues.append(_make_issue("error", "EDI214_MISSING_AT7", "EDI 214 requires at least one AT7 (Shipment Status Details) segment.", transaction_set="214", control_number=ctrl))

    events: List[Dict[str, Any]] = []
    current_event: Optional[Dict[str, Any]] = None
    for seg in segs:
        sid, els = seg["id"], seg["elements"]
        if sid == "AT7":
            status_code = _el(els, 1).strip()
            reason_code = _el(els, 2).strip()
            appt_status = _el(els, 3).strip()
            appt_reason = _el(els, 4).strip()
            date_val = _el(els, 5).strip()
            time_val = _el(els, 6).strip()
            time_code = _el(els, 7).strip()

            if not status_code and not appt_status:
                issues.append(_make_issue("error", "EDI214_AT7_NO_STATUS", "AT7 requires AT701 or AT703 status code.", segment_index=seg["index"], segment_id="AT7", transaction_set="214", control_number=ctrl))
            if status_code and not reason_code:
                issues.append(_make_issue("error", "EDI214_AT7_MISSING_REASON", f'AT7 status "{status_code}" requires AT702 reason code.', segment_index=seg["index"], segment_id="AT7", transaction_set="214", control_number=ctrl))
            if appt_status and not appt_reason:
                issues.append(_make_issue("error", "EDI214_AT7_MISSING_APPT_REASON", f'AT7 appointment status "{appt_status}" requires AT704 reason code.', segment_index=seg["index"], segment_id="AT7", transaction_set="214", control_number=ctrl))
            if not _is_valid_date8(date_val):
                issues.append(_make_issue("error", "EDI214_AT7_INVALID_DATE", f'AT705 date must be valid YYYYMMDD (found "{date_val}").', segment_index=seg["index"], segment_id="AT7", transaction_set="214", control_number=ctrl))
            if time_val and not re.fullmatch(r"\d{4}(\d{2}(\d{2})?)?", time_val):
                issues.append(_make_issue("error", "EDI214_AT7_INVALID_TIME", f'AT706 time must be HHMM/HHMMSS (found "{time_val}").', segment_index=seg["index"], segment_id="AT7", transaction_set="214", control_number=ctrl))

            sc = status_code or appt_status
            rc = reason_code or appt_reason
            current_event = {
                "status_code": sc,
                "status_description": CODE_TABLES["at7_status_codes"].get(sc, sc),
                "reason_code": rc,
                "reason_description": CODE_TABLES["at7_reason_codes"].get(rc, rc),
                "date": date_val,
                "time": time_val or None,
                "time_code": time_code or None,
                "location": None,
                "equipment": None,
                "segment_index": seg["index"],
            }
            events.append(current_event)
        elif sid == "MS1" and current_event is not None:
            city = _el(els, 1).strip()
            state = _el(els, 2).strip()
            country = _el(els, 3).strip()
            lon = _el(els, 4).strip()
            lat = _el(els, 5).strip()
            if not city and (not lon or not lat):
                issues.append(_make_issue("error", "EDI214_MS1_INCOMPLETE", "MS1 requires MS101 city or MS104/MS105 coordinates.", segment_index=seg["index"], segment_id="MS1", transaction_set="214", control_number=ctrl))
            current_event["location"] = {"city": city or None, "state": state or None, "country": country or None, "longitude": lon or None, "latitude": lat or None}
        elif sid == "MS2" and current_event is not None:
            eq_scac = _el(els, 1).strip()
            eq_num = _el(els, 2).strip()
            eq_type = _el(els, 3).strip()
            if not eq_scac or not eq_num:
                issues.append(_make_issue("error", "EDI214_MS2_INCOMPLETE", "MS2 requires MS201 (SCAC) and MS202 (Equipment Number).", segment_index=seg["index"], segment_id="MS2", transaction_set="214", control_number=ctrl))
            current_event["equipment"] = {"scac": eq_scac, "number": eq_num, "type": eq_type or None}

    if at7s and not ms1s:
        issues.append(_make_issue("warning", "EDI214_MISSING_MS1", "EDI 214 has AT7 events without MS1 location segment.", transaction_set="214", control_number=ctrl))
    if at7s and not ms2s:
        issues.append(_make_issue("warning", "EDI214_MISSING_MS2", "EDI 214 has AT7 events without MS2 equipment segment.", transaction_set="214", control_number=ctrl))

    return {
        "reference_id": _el(b10["elements"], 1).strip() if b10 else None,
        "shipment_id": _el(b10["elements"], 2).strip() if b10 else None,
        "scac": _el(b10["elements"], 3).strip() if b10 else None,
        "references": [{"id": _el(s["elements"], 1).strip(), "qualifier": _el(s["elements"], 2).strip()} for s in l11s],
        "events": events,
    }


def _validate_210(tx: Dict[str, Any], issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    segs = tx["segments"]
    ctrl = tx["control_number"]
    b3 = next((s for s in segs if s["id"] == "B3"), None)
    parties = _parse_parties(segs)
    l1s = [s for s in segs if s["id"] == "L1"]
    l3 = next((s for s in segs if s["id"] == "L3"), None)

    b307_cents: Optional[int] = None
    if b3 is None:
        issues.append(_make_issue("error", "EDI210_MISSING_B3", "EDI 210 requires mandatory B3 segment.", transaction_set="210", control_number=ctrl))
    else:
        if not _el(b3["elements"], 2).strip():
            issues.append(_make_issue("error", "EDI210_MISSING_INVOICE_NUM", "EDI 210 B302 (Invoice Number) is required.", segment_index=b3["index"], segment_id="B3", transaction_set="210", control_number=ctrl))
        if not _el(b3["elements"], 4).strip():
            issues.append(_make_issue("error", "EDI210_MISSING_PAYMENT_METHOD", "EDI 210 B304 (Payment Method) is required.", segment_index=b3["index"], segment_id="B3", transaction_set="210", control_number=ctrl))
        if not _is_valid_date8(_el(b3["elements"], 6).strip()):
            issues.append(_make_issue("error", "EDI210_INVALID_B306_DATE", f'EDI 210 B306 date must be YYYYMMDD (found "{_el(b3["elements"], 6)}").', segment_index=b3["index"], segment_id="B3", transaction_set="210", control_number=ctrl))
        b307_cents = _parse_n2_cents(_el(b3["elements"], 7))
        if b307_cents is None:
            issues.append(_make_issue("error", "EDI210_INVALID_B307_AMOUNT", f'EDI 210 B307 Net Amount Due is missing or invalid ("{_el(b3["elements"], 7)}").', segment_index=b3["index"], segment_id="B3", transaction_set="210", control_number=ctrl))
        if not _el(b3["elements"], 11).strip():
            issues.append(_make_issue("error", "EDI210_MISSING_SCAC", "EDI 210 B311 (Carrier SCAC) is required.", segment_index=b3["index"], segment_id="B3", transaction_set="210", control_number=ctrl))

    if not parties:
        issues.append(_make_issue("error", "EDI210_MISSING_N1", "EDI 210 requires at least one N1 party segment.", transaction_set="210", control_number=ctrl))

    charge_lines: List[Dict[str, Any]] = []
    current_line: Optional[Dict[str, Any]] = None
    l1_sum_cents = 0

    for seg in segs:
        sid, els = seg["id"], seg["elements"]
        if sid == "LX":
            current_line = {"line_number": _el(els, 1).strip(), "description": None, "weight": None, "billed_qty": None, "rate": None, "rate_qualifier": None, "charge_cents": None, "charge_dollars": None, "charge_code": None}
            charge_lines.append(current_line)
        elif sid == "L5":
            if current_line is None:
                current_line = {"line_number": str(len(charge_lines) + 1), "description": None, "weight": None, "billed_qty": None, "rate": None, "rate_qualifier": None, "charge_cents": None, "charge_dollars": None, "charge_code": None}
                charge_lines.append(current_line)
            current_line["description"] = _el(els, 2).strip() or None
        elif sid == "L0" and current_line is not None:
            current_line["billed_qty"] = _parse_float(_el(els, 2))
            current_line["weight"] = _parse_float(_el(els, 4))
        elif sid == "L1":
            if current_line is None:
                current_line = {"line_number": str(len(charge_lines) + 1), "description": None, "weight": None, "billed_qty": None, "rate": None, "rate_qualifier": None, "charge_cents": None, "charge_dollars": None, "charge_code": None}
                charge_lines.append(current_line)
            cents = _parse_n2_cents(_el(els, 4))
            if cents is None:
                issues.append(_make_issue("error", "EDI210_INVALID_L104_CHARGE", f'EDI 210 L104 line charge is missing or invalid ("{_el(els, 4)}").', segment_index=seg["index"], segment_id="L1", transaction_set="210", control_number=ctrl))
            else:
                l1_sum_cents += cents
            current_line["rate"] = _parse_float(_el(els, 2))
            current_line["rate_qualifier"] = _el(els, 3).strip() or None
            current_line["charge_cents"] = cents
            current_line["charge_dollars"] = _cents_to_dollars(cents)
            current_line["charge_code"] = _el(els, 8).strip() or None
            if not current_line["description"] and _el(els, 12).strip():
                current_line["description"] = _el(els, 12).strip()

    if not l1s:
        issues.append(_make_issue("error", "EDI210_MISSING_L1", "EDI 210 requires at least one L1 charge segment.", transaction_set="210", control_number=ctrl))

    l305_cents: Optional[int] = None
    if l3 is None:
        issues.append(_make_issue("error", "EDI210_MISSING_L3", "EDI 210 requires mandatory L3 summary segment.", transaction_set="210", control_number=ctrl))
    elif _el(l3["elements"], 5).strip():
        l305_cents = _parse_n2_cents(_el(l3["elements"], 5))
        if l305_cents is None:
            issues.append(_make_issue("error", "EDI210_INVALID_L305_CHARGE", f'EDI 210 L305 total charge is non-numeric ("{_el(l3["elements"], 5)}").', segment_index=l3["index"], segment_id="L3", transaction_set="210", control_number=ctrl))

    if l1s and b307_cents is not None and l1_sum_cents != b307_cents:
        issues.append(
            _make_issue(
                "error",
                "EDI210_L1_B307_MISMATCH",
                f"EDI 210 charge reconciliation failed: SUM(L104) = ${_cents_to_dollars(l1_sum_cents):.2f} ({l1_sum_cents} cents) != B307 ${_cents_to_dollars(b307_cents):.2f} ({b307_cents} cents).",
                segment_index=b3["index"] if b3 else None,
                segment_id="B3",
                transaction_set="210",
                control_number=ctrl,
            )
        )

    if l3 is not None and l305_cents is not None:
        if b307_cents is not None and l305_cents != b307_cents:
            issues.append(
                _make_issue(
                    "error",
                    "EDI210_L305_B307_MISMATCH",
                    f"EDI 210 L305 total charge ${_cents_to_dollars(l305_cents):.2f} != B307 ${_cents_to_dollars(b307_cents):.2f}.",
                    segment_index=l3["index"],
                    segment_id="L3",
                    transaction_set="210",
                    control_number=ctrl,
                )
            )
        elif l1s and l305_cents != l1_sum_cents:
            issues.append(
                _make_issue(
                    "error",
                    "EDI210_L305_L1_MISMATCH",
                    f"EDI 210 L305 total charge ${_cents_to_dollars(l305_cents):.2f} != SUM(L104) ${_cents_to_dollars(l1_sum_cents):.2f}.",
                    segment_index=l3["index"],
                    segment_id="L3",
                    transaction_set="210",
                    control_number=ctrl,
                )
            )

    return {
        "invoice_number": _el(b3["elements"], 2).strip() if b3 else None,
        "shipment_id": (_el(b3["elements"], 3).strip() or None) if b3 else None,
        "payment_method": _el(b3["elements"], 4).strip() if b3 else None,
        "invoice_date": _el(b3["elements"], 6).strip() if b3 else None,
        "net_amount_due_dollars": _cents_to_dollars(b307_cents),
        "net_amount_due_cents": b307_cents,
        "scac": _el(b3["elements"], 11).strip() if b3 else None,
        "parties": parties,
        "charge_lines": charge_lines,
        "reconciliation": {
            "l1_sum_dollars": _cents_to_dollars(l1_sum_cents),
            "l1_sum_cents": l1_sum_cents,
            "b307_dollars": _cents_to_dollars(b307_cents),
            "l305_dollars": _cents_to_dollars(l305_cents),
            "balanced": b307_cents is not None and l1_sum_cents == b307_cents and (l305_cents is None or l305_cents == b307_cents),
        },
    }


def _validate_997(tx: Dict[str, Any], issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    segs = tx["segments"]
    ctrl = tx["control_number"]
    ak1 = next((s for s in segs if s["id"] == "AK1"), None)
    ak9 = next((s for s in segs if s["id"] == "AK9"), None)

    if ak1 is None:
        issues.append(_make_issue("error", "EDI997_MISSING_AK1", "EDI 997 requires mandatory AK1 segment.", transaction_set="997", control_number=ctrl))
    else:
        if not _el(ak1["elements"], 1).strip():
            issues.append(_make_issue("error", "EDI997_MISSING_AK101", "EDI 997 AK101 is required.", segment_index=ak1["index"], segment_id="AK1", transaction_set="997", control_number=ctrl))
        if not _el(ak1["elements"], 2).strip():
            issues.append(_make_issue("error", "EDI997_MISSING_AK102", "EDI 997 AK102 is required.", segment_index=ak1["index"], segment_id="AK1", transaction_set="997", control_number=ctrl))

    tx_responses: List[Dict[str, Any]] = []
    current_resp: Optional[Dict[str, Any]] = None
    for seg in segs:
        sid, els = seg["id"], seg["elements"]
        if sid == "AK2":
            current_resp = {
                "transaction_set_id": _el(els, 1).strip(),
                "control_number": _el(els, 2).strip(),
                "status_code": None,
                "status": None,
                "syntax_errors": [],
            }
            tx_responses.append(current_resp)
        elif sid == "AK3" and current_resp is not None:
            current_resp["syntax_errors"].append({"type": "segment", "segment_id": _el(els, 1).strip(), "position": _el(els, 2).strip(), "error_code": _el(els, 4).strip() or None})
        elif sid == "AK4" and current_resp is not None:
            current_resp["syntax_errors"].append({"type": "element", "element_position": _el(els, 1).strip(), "reference_number": _el(els, 2).strip() or None, "error_code": _el(els, 3).strip() or None, "bad_data": _el(els, 4).strip() or None})
        elif sid == "AK5" and current_resp is not None:
            code = _el(els, 1).strip()
            current_resp["status_code"] = code
            current_resp["status"] = CODE_TABLES["ak5_status_codes"].get(code, code)
            if code not in CODE_TABLES["ak5_status_codes"]:
                issues.append(_make_issue("error", "EDI997_INVALID_AK501", f'EDI 997 AK501 status "{code}" is invalid.', segment_index=seg["index"], segment_id="AK5", transaction_set="997", control_number=ctrl))

    ak9_summary = None
    if ak9 is None:
        issues.append(_make_issue("error", "EDI997_MISSING_AK9", "EDI 997 requires mandatory AK9 segment.", transaction_set="997", control_number=ctrl))
    else:
        status_code = _el(ak9["elements"], 1).strip()
        if status_code not in CODE_TABLES["ak9_status_codes"]:
            issues.append(_make_issue("error", "EDI997_INVALID_AK901", f'EDI 997 AK901 status "{status_code}" is invalid.', segment_index=ak9["index"], segment_id="AK9", transaction_set="997", control_number=ctrl))
        try:
            included = int(_el(ak9["elements"], 2).strip())
            received = int(_el(ak9["elements"], 3).strip())
            accepted = int(_el(ak9["elements"], 4).strip())
            if accepted > received or received > included or accepted < 0:
                issues.append(_make_issue("error", "EDI997_AK9_COUNT_LOGIC", f"EDI 997 AK9 counts inconsistent: accepted ({accepted}) <= received ({received}) <= included ({included}) violated.", segment_index=ak9["index"], segment_id="AK9", transaction_set="997", control_number=ctrl))
            if status_code == "A" and accepted != included:
                issues.append(_make_issue("error", "EDI997_AK9_ACCEPTED_MISMATCH", f"EDI 997 AK901 is 'A' but accepted ({accepted}) != included ({included}).", segment_index=ak9["index"], segment_id="AK9", transaction_set="997", control_number=ctrl))
        except ValueError:
            included = received = accepted = None
            issues.append(_make_issue("error", "EDI997_INVALID_AK9_COUNTS", "EDI 997 AK902/AK903/AK904 must be integers.", segment_index=ak9["index"], segment_id="AK9", transaction_set="997", control_number=ctrl))

        ak9_summary = {
            "status_code": status_code,
            "status": CODE_TABLES["ak9_status_codes"].get(status_code, status_code),
            "included_count": included,
            "received_count": received,
            "accepted_count": accepted,
        }

    return {
        "acknowledged_group_id": _el(ak1["elements"], 1).strip() if ak1 else None,
        "acknowledged_group_control_number": _el(ak1["elements"], 2).strip() if ak1 else None,
        "transaction_responses": tx_responses,
        "group_response": ak9_summary,
    }


def _validate_322(tx: Dict[str, Any], issues: List[Dict[str, Any]]) -> Dict[str, Any]:
    segs = tx["segments"]
    ctrl = tx["control_number"]
    q5 = next((s for s in segs if s["id"] == "Q5"), None)
    n7s = [s for s in segs if s["id"] == "N7"]
    w2s = [s for s in segs if s["id"] == "W2"]
    r4s = [s for s in segs if s["id"] == "R4"]
    m7s = [s for s in segs if s["id"] == "M7"]

    if q5 is None:
        issues.append(_make_issue("error", "EDI322_MISSING_Q5", "EDI 322 requires mandatory Q5 (Status Details) segment.", transaction_set="322", control_number=ctrl))
    else:
        if not _el(q5["elements"], 1).strip():
            issues.append(_make_issue("error", "EDI322_MISSING_Q501", "EDI 322 Q501 status code is required.", segment_index=q5["index"], segment_id="Q5", transaction_set="322", control_number=ctrl))
        q502 = _el(q5["elements"], 2).strip()
        if not _is_valid_date8(q502):
            issues.append(_make_issue("error", "EDI322_INVALID_Q502_DATE", f'EDI 322 Q502 date must be YYYYMMDD (found "{q502}").', segment_index=q5["index"], segment_id="Q5", transaction_set="322", control_number=ctrl))
        q503 = _el(q5["elements"], 3).strip()
        if q503 and not re.fullmatch(r"\d{4}(\d{2})?", q503):
            issues.append(_make_issue("error", "EDI322_INVALID_Q503_TIME", f'EDI 322 Q503 time must be HHMM/HHMMSS (found "{q503}").', segment_index=q5["index"], segment_id="Q5", transaction_set="322", control_number=ctrl))

    if not n7s:
        issues.append(_make_issue("error", "EDI322_MISSING_N7", "EDI 322 requires at least one N7 (Container/Chassis Equipment Details) segment.", transaction_set="322", control_number=ctrl))

    equipment = []
    for s in n7s:
        initial = _el(s["elements"], 1).strip()
        number = _el(s["elements"], 2).strip()
        if not initial or not number:
            issues.append(_make_issue("error", "EDI322_INCOMPLETE_N7", "EDI 322 N7 requires N701 (Initial) and N702 (Number).", segment_index=s["index"], segment_id="N7", transaction_set="322", control_number=ctrl))
        equipment.append(
            {
                "initial": initial,
                "number": number,
                "equipment_id": f"{initial}{number}",
                "weight": _parse_float(_el(s["elements"], 3)),
                "description_code": _el(s["elements"], 11).strip() or None,
                "length": _el(s["elements"], 15).strip() or None,
                "equipment_type": _el(s["elements"], 22).strip() or None,
            }
        )

    if not r4s and not w2s:
        issues.append(_make_issue("error", "EDI322_MISSING_R4_OR_W2", "EDI 322 requires at least one R4 (Port/Terminal) or W2 (Equipment ID) segment.", transaction_set="322", control_number=ctrl))

    terminals = []
    for s in r4s:
        fn_code = _el(s["elements"], 1).strip()
        loc_qual = _el(s["elements"], 2).strip()
        loc_id = _el(s["elements"], 3).strip()
        port_name = _el(s["elements"], 4).strip()
        if not fn_code:
            issues.append(_make_issue("error", "EDI322_MISSING_R401", "EDI 322 R401 function code is required.", segment_index=s["index"], segment_id="R4", transaction_set="322", control_number=ctrl))
        if not loc_id and not port_name:
            issues.append(_make_issue("error", "EDI322_INCOMPLETE_R4", "EDI 322 R4 requires R403 location ID or R404 port/terminal name.", segment_index=s["index"], segment_id="R4", transaction_set="322", control_number=ctrl))
        terminals.append(
            {
                "function_code": fn_code,
                "function_description": CODE_TABLES["r4_function_codes"].get(fn_code, fn_code),
                "location_qualifier": loc_qual or None,
                "location_id": loc_id or None,
                "port_name": port_name or None,
                "country": _el(s["elements"], 5).strip() or None,
                "state": _el(s["elements"], 8).strip() or None,
            }
        )

    rail_equipment = []
    for s in w2s:
        initial = _el(s["elements"], 1).strip()
        number = _el(s["elements"], 2).strip()
        if not initial or not number:
            issues.append(_make_issue("error", "EDI322_INCOMPLETE_W2", "EDI 322 W2 requires W201 and W202.", segment_index=s["index"], segment_id="W2", transaction_set="322", control_number=ctrl))
        rail_equipment.append(
            {
                "initial": initial,
                "number": number,
                "commodity_code": _el(s["elements"], 3).strip() or None,
                "description_code": _el(s["elements"], 4).strip() or None,
                "status_code": _el(s["elements"], 5).strip() or None,
                "chassis_initial": _el(s["elements"], 11).strip() or None,
                "chassis_number": _el(s["elements"], 12).strip() or None,
            }
        )

    q5_code = _el(q5["elements"], 1).strip() if q5 else None
    return {
        "status_code": q5_code,
        "status_description": CODE_TABLES["q5_status_codes"].get(q5_code or "", q5_code),
        "status_date": (_el(q5["elements"], 2).strip() or None) if q5 else None,
        "status_time": (_el(q5["elements"], 3).strip() or None) if q5 else None,
        "time_code": (_el(q5["elements"], 4).strip() or None) if q5 else None,
        "equipment": equipment,
        "rail_equipment": rail_equipment,
        "terminals": terminals,
        "seals": [_el(s["elements"], 1).strip() for s in m7s if _el(s["elements"], 1).strip()],
    }


def parse_x12(raw: str) -> Dict[str, Any]:
    """Parse and validate an ANSI ASC X12 Freight EDI document."""
    issues: List[Dict[str, Any]] = []
    if not isinstance(raw, str) or not raw.strip():
        issues.append(_make_issue("error", "EMPTY_INPUT", "EDI payload is empty or not a string."))
        return {
            "valid": False,
            "delimiters": detect_delimiters(""),
            "segment_count": 0,
            "interchanges": [],
            "transactions": [],
            "segments": [],
            "errors": issues,
            "warnings": [],
            "issues": issues,
        }

    delimiters = detect_delimiters(raw)
    if not delimiters["detected"]:
        issues.append(_make_issue("error", "MISSING_ISA", "Payload must begin with a valid ANSI X12 ISA header."))

    segments = _split_segments(raw, delimiters)
    interchanges: List[Dict[str, Any]] = []
    transactions: List[Dict[str, Any]] = []

    current_isa: Optional[Dict[str, Any]] = None
    current_gs: Optional[Dict[str, Any]] = None
    current_tx: Optional[Dict[str, Any]] = None

    validators = {
        "204": _validate_204,
        "990": _validate_990,
        "214": _validate_214,
        "210": _validate_210,
        "997": _validate_997,
        "322": _validate_322,
    }

    for seg in segments:
        sid = seg["id"]
        els = seg["elements"]

        if sid == "ISA":
            if current_isa is not None:
                issues.append(_make_issue("error", "UNCLOSED_ISA", "New ISA appeared before previous ISA closed with IEA.", segment_index=seg["index"], segment_id="ISA"))
            header = _validate_isa_header(seg, delimiters, issues)
            current_isa = {"header": header, "control_number": header["control_number"], "segment_index": seg["index"], "groups": [], "trailer": None}
            interchanges.append(current_isa)
        elif sid == "GS":
            if current_isa is None:
                issues.append(_make_issue("error", "GS_OUTSIDE_ISA", "GS appeared outside an ISA interchange.", segment_index=seg["index"], segment_id="GS"))
            if current_gs is not None:
                issues.append(_make_issue("error", "UNCLOSED_GS", "New GS appeared before previous GS closed with GE.", segment_index=seg["index"], segment_id="GS"))
            gs_ctrl = _el(els, 6).strip()
            if not gs_ctrl:
                issues.append(_make_issue("error", "GS_MISSING_CONTROL_NUMBER", "GS06 functional group control number is required.", segment_index=seg["index"], segment_id="GS"))
            current_gs = {
                "functional_id": _el(els, 1).strip(),
                "sender_code": _el(els, 2).strip(),
                "receiver_code": _el(els, 3).strip(),
                "date": _el(els, 4).strip(),
                "time": _el(els, 5).strip(),
                "control_number": gs_ctrl,
                "agency_code": _el(els, 7).strip(),
                "version": _el(els, 8).strip(),
                "segment_index": seg["index"],
                "transactions": [],
                "seen_st_controls": set(),
                "trailer": None,
            }
            if current_isa is not None:
                current_isa["groups"].append(current_gs)
        elif sid == "ST":
            if current_gs is None:
                issues.append(_make_issue("error", "ST_OUTSIDE_GS", "ST appeared outside a GS functional group.", segment_index=seg["index"], segment_id="ST"))
            if current_tx is not None:
                issues.append(_make_issue("error", "UNCLOSED_ST", "New ST appeared before previous ST closed with SE.", segment_index=seg["index"], segment_id="ST"))
            tx_id = _el(els, 1).strip()
            st_ctrl = _el(els, 2).strip()
            if not tx_id:
                issues.append(_make_issue("error", "ST_MISSING_SET_ID", "ST01 transaction set identifier is required.", segment_index=seg["index"], segment_id="ST"))
            if not st_ctrl or not (4 <= len(st_ctrl) <= 9):
                issues.append(_make_issue("error", "ST_INVALID_CONTROL_NUMBER", f'ST02 control number must be 4-9 chars (found "{st_ctrl}").', segment_index=seg["index"], segment_id="ST", transaction_set=tx_id))
            if current_gs is not None and st_ctrl:
                if st_ctrl in current_gs["seen_st_controls"]:
                    issues.append(_make_issue("error", "DUPLICATE_ST02", f'Duplicate ST02 control number "{st_ctrl}" in group GS06="{current_gs["control_number"]}".', segment_index=seg["index"], segment_id="ST", transaction_set=tx_id, control_number=st_ctrl))
                current_gs["seen_st_controls"].add(st_ctrl)

            expected_gs01 = CODE_TABLES["functional_group_by_tx"].get(tx_id)
            if current_gs is not None and expected_gs01 and current_gs["functional_id"] != expected_gs01:
                issues.append(
                    _make_issue(
                        "error",
                        "GS01_TX_MISMATCH",
                        f'GS01 "{current_gs["functional_id"]}" does not match transaction set {tx_id} (expected "{expected_gs01}").',
                        segment_index=seg["index"],
                        segment_id="ST",
                        transaction_set=tx_id,
                        control_number=st_ctrl,
                    )
                )

            current_tx = {
                "transaction_set": tx_id,
                "transaction_name": CODE_TABLES["transaction_names"].get(tx_id, f"X12 Transaction Set {tx_id}"),
                "control_number": st_ctrl,
                "functional_group_id": current_gs["functional_id"] if current_gs else None,
                "start_segment_index": seg["index"],
                "end_segment_index": None,
                "declared_segment_count": None,
                "actual_segment_count": 1,
                "segments": [seg],
                "data": None,
            }
            transactions.append(current_tx)
            if current_gs is not None:
                current_gs["transactions"].append(current_tx)
        elif sid == "SE":
            if current_tx is None:
                issues.append(_make_issue("error", "UNEXPECTED_SE", "SE appeared without an open ST.", segment_index=seg["index"], segment_id="SE"))
                continue
            current_tx["segments"].append(seg)
            current_tx["actual_segment_count"] = len(current_tx["segments"])
            current_tx["end_segment_index"] = seg["index"]

            se01_raw = _el(els, 1).strip()
            se02 = _el(els, 2).strip()
            try:
                declared = int(se01_raw)
            except ValueError:
                declared = None
            current_tx["declared_segment_count"] = declared

            if declared is None or declared != current_tx["actual_segment_count"]:
                issues.append(
                    _make_issue(
                        "error",
                        "SE_SEGMENT_COUNT_MISMATCH",
                        f"SE01 declared {se01_raw or 'empty'} segments, but actual inclusive ST..SE count is {current_tx['actual_segment_count']}.",
                        segment_index=seg["index"],
                        segment_id="SE",
                        transaction_set=current_tx["transaction_set"],
                        control_number=current_tx["control_number"],
                    )
                )
            if se02 != current_tx["control_number"]:
                issues.append(
                    _make_issue(
                        "error",
                        "ST_SE_CONTROL_MISMATCH",
                        f'SE02 "{se02}" does not match ST02 "{current_tx["control_number"]}".',
                        segment_index=seg["index"],
                        segment_id="SE",
                        transaction_set=current_tx["transaction_set"],
                        control_number=current_tx["control_number"],
                    )
                )

            validator = validators.get(current_tx["transaction_set"])
            if validator is not None:
                current_tx["data"] = validator(current_tx, issues)
            else:
                issues.append(
                    _make_issue(
                        "warning",
                        "UNSUPPORTED_TRANSACTION_SET",
                        f"Transaction set {current_tx['transaction_set']} passed envelope validation; semantic rules cover 204, 990, 214, 210, 997, and 322.",
                        segment_index=seg["index"],
                        segment_id="SE",
                        transaction_set=current_tx["transaction_set"],
                        control_number=current_tx["control_number"],
                    )
                )
            current_tx = None
        elif sid == "GE":
            if current_tx is not None:
                issues.append(_make_issue("error", "UNCLOSED_ST", f'ST02="{current_tx["control_number"]}" was not closed by SE before GE.', segment_index=seg["index"], segment_id="GE"))
                current_tx = None
            if current_gs is None:
                issues.append(_make_issue("error", "UNEXPECTED_GE", "GE appeared without an open GS.", segment_index=seg["index"], segment_id="GE"))
                continue
            ge01_raw = _el(els, 1).strip()
            ge02 = _el(els, 2).strip()
            try:
                declared_tx = int(ge01_raw)
            except ValueError:
                declared_tx = None
            actual_tx = len(current_gs["transactions"])
            current_gs["trailer"] = {"declared_tx_count": declared_tx, "actual_tx_count": actual_tx, "control_number": ge02}

            if declared_tx is None or declared_tx != actual_tx:
                issues.append(_make_issue("error", "GE_TRANSACTION_COUNT_MISMATCH", f"GE01 declared {ge01_raw or 'empty'} transaction sets, actual {actual_tx}.", segment_index=seg["index"], segment_id="GE", control_number=current_gs["control_number"]))
            if ge02 != current_gs["control_number"]:
                issues.append(_make_issue("error", "GS_GE_CONTROL_MISMATCH", f'GE02 "{ge02}" does not match GS06 "{current_gs["control_number"]}".', segment_index=seg["index"], segment_id="GE", control_number=current_gs["control_number"]))
            current_gs = None
        elif sid == "IEA":
            if current_tx is not None:
                issues.append(_make_issue("error", "UNCLOSED_ST", f'ST02="{current_tx["control_number"]}" was not closed before IEA.', segment_index=seg["index"], segment_id="IEA"))
                current_tx = None
            if current_gs is not None:
                issues.append(_make_issue("error", "UNCLOSED_GS", f'GS06="{current_gs["control_number"]}" was not closed before IEA.', segment_index=seg["index"], segment_id="IEA"))
                current_gs = None
            if current_isa is None:
                issues.append(_make_issue("error", "UNEXPECTED_IEA", "IEA appeared without an open ISA.", segment_index=seg["index"], segment_id="IEA"))
                continue
            iea01_raw = _el(els, 1).strip()
            iea02 = _el(els, 2).strip()
            try:
                declared_grp = int(iea01_raw)
            except ValueError:
                declared_grp = None
            actual_grp = len(current_isa["groups"])
            current_isa["trailer"] = {"declared_group_count": declared_grp, "actual_group_count": actual_grp, "control_number": iea02}

            if declared_grp is None or declared_grp != actual_grp:
                issues.append(_make_issue("error", "IEA_GROUP_COUNT_MISMATCH", f"IEA01 declared {iea01_raw or 'empty'} functional groups, actual {actual_grp}.", segment_index=seg["index"], segment_id="IEA", control_number=current_isa["control_number"]))
            if iea02 != current_isa["control_number"]:
                issues.append(_make_issue("error", "ISA_IEA_CONTROL_MISMATCH", f'IEA02 "{iea02}" does not match ISA13 "{current_isa["control_number"]}".', segment_index=seg["index"], segment_id="IEA", control_number=current_isa["control_number"]))
            current_isa = None
        elif current_tx is not None:
            current_tx["segments"].append(seg)
            current_tx["actual_segment_count"] = len(current_tx["segments"])
        else:
            issues.append(_make_issue("error", "SEGMENT_OUTSIDE_TRANSACTION", f'Segment "{sid}" appeared outside an ST..SE envelope.', segment_index=seg["index"], segment_id=sid))

    if current_tx is not None:
        issues.append(_make_issue("error", "UNCLOSED_ST", f'ST02="{current_tx["control_number"]}" reached EOF without SE.', transaction_set=current_tx["transaction_set"], control_number=current_tx["control_number"]))
    if current_gs is not None:
        issues.append(_make_issue("error", "UNCLOSED_GS", f'GS06="{current_gs["control_number"]}" reached EOF without GE.', control_number=current_gs["control_number"]))
    if current_isa is not None:
        issues.append(_make_issue("error", "UNCLOSED_ISA", f'ISA13="{current_isa["control_number"]}" reached EOF without IEA.', control_number=current_isa["control_number"]))

    errors = [i for i in issues if i["severity"] == "error"]
    warnings = [i for i in issues if i["severity"] == "warning"]

    return {
        "valid": len(errors) == 0,
        "delimiters": delimiters,
        "segment_count": len(segments),
        "interchanges": [
            {
                "header": isa["header"],
                "trailer": isa["trailer"],
                "group_count": len(isa["groups"]),
                "groups": [
                    {
                        "functional_id": gs["functional_id"],
                        "sender_code": gs["sender_code"],
                        "receiver_code": gs["receiver_code"],
                        "date": gs["date"],
                        "time": gs["time"],
                        "control_number": gs["control_number"],
                        "version": gs["version"],
                        "transaction_count": len(gs["transactions"]),
                        "trailer": gs["trailer"],
                    }
                    for gs in isa["groups"]
                ],
            }
            for isa in interchanges
        ],
        "transactions": [
            {
                "transaction_set": tx["transaction_set"],
                "transaction_name": tx["transaction_name"],
                "control_number": tx["control_number"],
                "functional_group_id": tx["functional_group_id"],
                "declared_segment_count": tx["declared_segment_count"],
                "actual_segment_count": tx["actual_segment_count"],
                "data": tx["data"],
            }
            for tx in transactions
        ],
        "segments": segments,
        "errors": errors,
        "warnings": warnings,
        "issues": issues,
    }


def validate_x12(raw: str, *, strict: bool = False) -> Dict[str, Any]:
    """Validate an ANSI ASC X12 Freight EDI document and return an audit report."""
    parsed = parse_x12(raw)
    valid = (len(parsed["errors"]) == 0 and len(parsed["warnings"]) == 0) if strict else parsed["valid"]
    return {
        "valid": valid,
        "strict": strict,
        "delimiters": parsed["delimiters"],
        "segment_count": parsed["segment_count"],
        "interchange_count": len(parsed["interchanges"]),
        "transaction_count": len(parsed["transactions"]),
        "transactions": parsed["transactions"],
        "error_count": len(parsed["errors"]),
        "warning_count": len(parsed["warnings"]),
        "errors": parsed["errors"],
        "warnings": parsed["warnings"],
    }


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        prog="x12-edi-validate",
        description="ANSI ASC X12 Freight EDI Validator (204, 990, 214, 210, 997, 322) — Strong Tower Consulting, LLC",
    )
    parser.add_argument("args", nargs="+", help="[validate|parse] <file|->")
    parser.add_argument("--json", dest="as_json", action="store_true", help="Output JSON report")
    parser.add_argument("--strict", action="store_true", help="Fail on warnings as well as errors")
    parser.add_argument("--version", action="version", version=VERSION)

    ns = parser.parse_args(argv)
    pos = list(ns.args)
    command = "validate"
    if pos[0] in ("validate", "parse"):
        command = pos.pop(0)
    if not pos:
        print("Error: missing EDI input file path (or '-' for stdin).", file=sys.stderr)
        return 2

    target = pos[0]
    try:
        raw = sys.stdin.read() if target == "-" else Path(target).read_text(encoding="utf-8")
    except OSError as exc:
        print(f'Error reading "{target}": {exc}', file=sys.stderr)
        return 2

    if command == "parse":
        parsed = parse_x12(raw)
        print(json.dumps(parsed, indent=2))
        return 0 if parsed["valid"] else 1

    report = validate_x12(raw, strict=ns.strict)
    if ns.as_json:
        print(json.dumps(report, indent=2))
        return 0 if report["valid"] else 1

    label = "VALID" if report["valid"] else "INVALID"
    print(f"[{label}] {target} — {report['segment_count']} segments, {report['transaction_count']} transaction(s), {report['error_count']} error(s), {report['warning_count']} warning(s)")
    for tx in report["transactions"]:
        print(f"  * X12 {tx['transaction_set']} ({tx['transaction_name']}) | ST02={tx['control_number']} | SE01={tx['declared_segment_count']} (actual {tx['actual_segment_count']})")
    for err in report["errors"]:
        loc = f" [seg #{err['segment_index']} {err['segment_id'] or ''}]" if err["segment_index"] else ""
        print(f"  [ERROR] {err['code']}{loc}: {err['message']}")
    for warn in report["warnings"]:
        loc = f" [seg #{warn['segment_index']} {warn['segment_id'] or ''}]" if warn["segment_index"] else ""
        print(f"  [WARN]  {warn['code']}{loc}: {warn['message']}")
    return 0 if report["valid"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
