/**
 * ANSI ASC X12 Freight EDI Parser & Validator (Zero-Dependency ES Module)
 *
 * Supported Freight Transaction Sets:
 *   - 204: Motor Carrier Load Tender (SM)
 *   - 990: Response to a Load Tender (GF)
 *   - 214: Transportation Carrier Shipment Status Message (QM)
 *   - 210: Motor Carrier Freight Details and Invoice (IM)
 *   - 997: Functional Acknowledgment (FA)
 *   - 322: Terminal Operations and Intermodal Ramp Activity (SO)
 *
 * Authored by Strong Tower Consulting, LLC (https://strongtoweronline.com/)
 * Forest City, Iowa | Founded July 29, 2008 | MIT License
 */

export const CODE_TABLES = Object.freeze({
  functionalGroupByTx: Object.freeze({
    '204': 'SM',
    '990': 'GF',
    '214': 'QM',
    '210': 'IM',
    '997': 'FA',
    '322': 'SO',
  }),
  transactionNames: Object.freeze({
    '204': 'Motor Carrier Load Tender',
    '990': 'Response to a Load Tender',
    '214': 'Transportation Carrier Shipment Status Message',
    '210': 'Motor Carrier Freight Details and Invoice',
    '997': 'Functional Acknowledgment',
    '322': 'Terminal Operations and Intermodal Ramp Activity',
  }),
  b2aPurposeCodes: Object.freeze({
    '00': 'Original',
    '01': 'Cancellation',
    '04': 'Change',
    '05': 'Replace',
    '06': 'Confirmation',
  }),
  b1ActionCodes: Object.freeze({
    A: 'Accepted',
    D: 'Declined',
    E: 'Conditional / Accepted with Changes',
  }),
  s5StopReasonCodes: Object.freeze({
    CL: 'Complete Load',
    CU: 'Complete Unload',
    LD: 'Load',
    UL: 'Unload',
    PL: 'Part Load',
    PU: 'Part Unload',
    DT: 'Drop Trailer',
    PT: 'Pick Up Trailer',
    RT: 'Retrieve Trailer',
    ST: 'Stop Off',
  }),
  at7StatusCodes: Object.freeze({
    AA: 'Pick-Up Appointment Date/Time',
    AB: 'Delivery Appointment Date/Time',
    AF: 'Carrier Departed Pick-Up Location with Shipment',
    AG: 'Estimated Delivery',
    AH: 'Attempted Delivery',
    AI: 'Shipment Has Been Reconsigned',
    AJ: 'Tendered for Delivery',
    AL: 'Loaded on Rail Car',
    AM: 'Loaded on Truck',
    AR: 'Rail Arrival at Destination Intermodal Ramp',
    AV: 'Available for Delivery',
    CA: 'Shipment Cancelled',
    CD: 'Carrier Departed Delivery Location',
    CP: 'Completed Loading at Pick-Up Location',
    D1: 'Completed Unloading at Delivery Location',
    I1: 'In-Gate',
    J1: 'Delivered to Connecting Line',
    K1: 'Arrived at Customs',
    L1: 'Loading',
    OA: 'Out-Gate',
    P1: 'Departed Terminal Location',
    PR: 'U.S. Customs Hold at In-Bond Location',
    RL: 'Rail Departure from Origin Intermodal Ramp',
    SD: 'Shipment Delayed',
    X1: 'Arrived at Delivery Location',
    X2: 'Estimated Date/Time of Arrival at Consignee',
    X3: 'Arrived at Pick-Up Location',
    X4: 'Arrived at Terminal Location',
    X5: 'Arrived at Delivery Location Loading Dock',
    X6: 'En Route to Delivery Location',
    X8: 'Arrived at Pick-Up Location Loading Dock',
  }),
  at7ReasonCodes: Object.freeze({
    NS: 'Normal Status',
    NA: 'Normal Appointment',
    A1: 'Missed Delivery',
    A2: 'Incorrect Address',
    A3: 'Indirect Delivery',
    A5: 'Unable to Locate',
    A6: 'Address Corrected - Delivery Attempted',
    AD: 'Customer Requested Future Delivery',
    AF: 'Carrier Departed Pick-Up Location',
    AG: 'Consignee Related',
    AH: 'Driver Related',
    AI: 'Mechanical Breakdown',
    AJ: 'Other Carrier Related',
    AK: 'Damaged, Rewrapped in Hub',
    AL: 'Previous Stop',
    AN: 'Holiday - Closed',
    AO: 'Weather or Natural Disaster Related',
    AQ: 'Recipient Unavailable - Delivery Delayed',
    AR: 'Improper International Paperwork',
    AS: 'Hold Due to Customs Documentation Problems',
    AT: 'Unable to Contact Recipient for Broker Information',
    AV: 'Exceeds Service Limitations',
    AW: 'Past Cut-Off Time',
    AX: 'Insufficient Pick-Up Time',
    AY: 'Missed Pick-Up',
    AZ: 'Alternate Carrier Delivered',
    B1: 'Consignee Closed',
    B2: 'Trap for Customer',
    B5: 'Held for Payment',
    B8: 'Improper Unloading Facility or Equipment',
    B9: 'Receiving Time Restricted',
    BB: 'Held per Shipper',
    BC: 'Missing Documents',
    BD: 'Border Clearance',
    BF: 'Carrier Keying Error',
    BG: 'Other',
    BH: 'Insufficient Time to Complete Delivery',
    BI: 'Cartage Agent',
    BL: 'Held for Protective Service',
    BM: 'Flatcar Shortage',
    BN: 'Equipment Failure',
    BO: 'Railroad Failed to Meet Schedule',
    BP: 'Shipment Hold',
    BQ: 'Shipment Overweight',
    C1: 'Waiting for Customer Pick-Up',
    C2: 'Credit Hold',
    C3: 'Suspended at Customer Request',
    C4: 'Customer Vacation',
    C5: 'Customer Strike',
    C6: 'Waiting Shipping Instructions',
    C7: 'Waiting for Customer Specified Carrier',
    C8: 'Collect on Delivery Required',
    C9: 'Cash Not Available From Consignee',
    D1: 'Carrier Dispatch Error',
    D2: 'Driver Not Available',
  }),
  ak9StatusCodes: Object.freeze({
    A: 'Accepted',
    E: 'Accepted, But Errors Were Noted',
    M: 'Rejected, Message Authentication Code (MAC) Failed',
    P: 'Partially Accepted, At Least One Transaction Set Was Rejected',
    R: 'Rejected',
    W: 'Rejected, Assurance Failed Validity Tests',
    X: 'Rejected, Content After Decryption Could Not Be Analyzed',
  }),
  ak5StatusCodes: Object.freeze({
    A: 'Accepted',
    E: 'Accepted But Errors Were Noted',
    M: 'Rejected, Message Authentication Code (MAC) Failed',
    R: 'Rejected',
    W: 'Rejected, Assurance Failed Validity Tests',
    X: 'Rejected, Content After Decryption Could Not Be Analyzed',
  }),
  q5StatusCodes: Object.freeze({
    I: 'In-Gate (Container/Trailer Arrived at Terminal)',
    OA: 'Out-Gate (Container/Trailer Departed Terminal)',
    AR: 'Arrived at Intermodal Terminal / Ramp',
    AV: 'Available for Pick-Up / Drayage',
    RL: 'Rail Departure / Placed on Rail',
    UR: 'Unloaded from Rail Car',
    AL: 'Loaded on Rail Car',
    VA: 'Vessel Arrival',
    VD: 'Vessel Departure',
    UV: 'Unloaded from Vessel',
    AE: 'Loaded on Vessel',
    CD: 'Customs Released',
    CT: 'Customs Hold',
    NF: 'Free Time Expiration / Last Free Day Notice',
    P: 'Picked Up by Motor Carrier',
    D: 'Delivered / Grounded',
    E: 'Empty Container Returned',
  }),
  r4FunctionCodes: Object.freeze({
    L: 'Port of Loading',
    D: 'Port of Discharge',
    R: 'Place of Receipt',
    E: 'Place of Delivery',
    Y: 'Container Yard / Rail Ramp',
    M: 'Port of Transshipment',
    I: 'Interim Point / Terminal',
    '5': 'Intermodal Ramp / Rail Terminal',
  }),
  entityCodes: Object.freeze({
    SH: 'Shipper',
    CN: 'Consignee',
    BT: 'Bill-To Party',
    CA: 'Carrier',
    SF: 'Ship From',
    ST: 'Ship To',
    BY: 'Buying Party',
    SE: 'Selling Party',
    PF: 'Party to Receive Freight Bill',
    VN: 'Vendor',
    TR: 'Terminal',
    RI: 'Railroad / Intermodal Carrier',
  }),
});

const ISA_FIXED_LENGTHS = Object.freeze([
  2,  // ISA01 Authorization Information Qualifier
  10, // ISA02 Authorization Information
  2,  // ISA03 Security Information Qualifier
  10, // ISA04 Security Information
  2,  // ISA05 Interchange ID Qualifier
  15, // ISA06 Interchange Sender ID
  2,  // ISA07 Interchange ID Qualifier
  15, // ISA08 Interchange Receiver ID
  6,  // ISA09 Interchange Date (YYMMDD)
  4,  // ISA10 Interchange Time (HHMM)
  1,  // ISA11 Repetition Separator / Standards Identifier
  5,  // ISA12 Interchange Control Version Number
  9,  // ISA13 Interchange Control Number
  1,  // ISA14 Acknowledgment Requested
  1,  // ISA15 Usage Indicator
  1,  // ISA16 Component Element Separator
]);

function makeIssue(severity, code, message, location = {}) {
  return {
    severity,
    code,
    message,
    segmentIndex: location.segmentIndex ?? null,
    segmentId: location.segmentId ?? null,
    transactionSet: location.transactionSet ?? null,
    controlNumber: location.controlNumber ?? null,
  };
}

function parseN2Cents(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  if (/^[+-]?\d+$/.test(trimmed)) {
    return parseInt(trimmed, 10);
  }
  if (/^[+-]?\d+\.\d+$/.test(trimmed)) {
    return Math.round(parseFloat(trimmed) * 100);
  }
  return null;
}

function centsToDollars(cents) {
  if (cents === null || cents === undefined) return null;
  return Number((cents / 100).toFixed(2));
}

function isValidDate8(val) {
  if (!val || !/^\d{8}$/.test(val)) return false;
  const year = parseInt(val.slice(0, 4), 10);
  const month = parseInt(val.slice(4, 6), 10);
  const day = parseInt(val.slice(6, 8), 10);
  if (year < 1970 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

/**
 * Auto-detect ANSI X12 delimiters from the 106-character ISA header.
 * Supports non-padded fallback so malformed envelopes can still be audited.
 */
export function detectDelimiters(raw) {
  if (typeof raw !== 'string') {
    return {
      detected: false,
      elementSeparator: '*',
      subElementSeparator: ':',
      repetitionSeparator: '^',
      segmentTerminator: '~',
      isaFixedLengthValid: false,
      isaRawLength: 0,
    };
  }

  const cleaned = raw.replace(/^\uFEFF/, '').trimStart();
  if (!cleaned.startsWith('ISA') || cleaned.length < 4) {
    return {
      detected: false,
      elementSeparator: '*',
      subElementSeparator: ':',
      repetitionSeparator: '^',
      segmentTerminator: '~',
      isaFixedLengthValid: false,
      isaRawLength: 0,
    };
  }

  const elementSeparator = cleaned[3];

  // Standard ANSI X12 fixed 106-character ISA header:
  // index 0..2 = "ISA", index 3 = element sep, index 82 = ISA11 repetition sep,
  // index 104 = ISA16 component/sub-element sep, index 105 = segment terminator
  if (cleaned.length >= 106) {
    const candidateIsa = cleaned.slice(0, 105);
    const candidateParts = candidateIsa.split(elementSeparator);
    const candidateTerminator = cleaned[105];
    if (
      candidateParts.length === 17 &&
      candidateParts[0] === 'ISA' &&
      candidateParts[16].length === 1 &&
      candidateTerminator !== elementSeparator &&
      !/[A-Za-z0-9]/.test(candidateTerminator)
    ) {
      return {
        detected: true,
        elementSeparator,
        subElementSeparator: cleaned[104],
        repetitionSeparator: cleaned[82],
        segmentTerminator: candidateTerminator,
        isaFixedLengthValid: true,
        isaRawLength: 106,
      };
    }
  }

  // Fallback for non-padded ISA headers: scan 16 element separators
  let sepCount = 0;
  let pos = 3;
  let lastSepPos = -1;
  while (pos < cleaned.length && sepCount < 16) {
    if (cleaned[pos] === elementSeparator) {
      sepCount += 1;
      lastSepPos = pos;
    }
    pos += 1;
  }

  if (sepCount === 16 && lastSepPos + 2 < cleaned.length) {
    const subElementSeparator = cleaned[lastSepPos + 1];
    const segmentTerminator = cleaned[lastSepPos + 2];
    const isaRawLength = lastSepPos + 3;
    const isaSlice = cleaned.slice(0, lastSepPos + 2);
    const parts = isaSlice.split(elementSeparator);
    return {
      detected: true,
      elementSeparator,
      subElementSeparator,
      repetitionSeparator: parts[11] || '^',
      segmentTerminator,
      isaFixedLengthValid: isaRawLength === 106,
      isaRawLength,
    };
  }

  return {
    detected: false,
    elementSeparator,
    subElementSeparator: ':',
    repetitionSeparator: '^',
    segmentTerminator: cleaned.includes('~') ? '~' : '\n',
    isaFixedLengthValid: false,
    isaRawLength: 0,
  };
}

function splitSegments(raw, delimiters) {
  const cleaned = raw.replace(/^\uFEFF/, '');
  const segTerm = delimiters.segmentTerminator;
  const elSep = delimiters.elementSeparator;

  let rawSegments;
  if (segTerm === '\n' || segTerm === '\r') {
    rawSegments = cleaned.split(/\r\n|\n|\r/);
  } else {
    rawSegments = cleaned.split(segTerm);
  }

  const segments = [];
  for (let i = 0; i < rawSegments.length; i += 1) {
    const line = rawSegments[i].replace(/^[\r\n]+|[\r\n]+$/g, '');
    if (!line) continue;
    const elements = line.split(elSep);
    const id = elements[0].trim();
    if (!id) continue;
    segments.push({
      index: segments.length + 1,
      id,
      elements,
      raw: line,
    });
  }
  return segments;
}

function validateIsaHeader(seg, delimiters, issues) {
  const els = seg.elements;
  const elemCount = els.length - 1;
  if (elemCount !== 16) {
    issues.push(
      makeIssue(
        'error',
        'ISA_ELEMENT_COUNT',
        `ISA header must have exactly 16 data elements (found ${elemCount}).`,
        { segmentIndex: seg.index, segmentId: 'ISA' }
      )
    );
  }

  const rawWithTerminatorLen = seg.raw.length + 1;
  if (!delimiters.isaFixedLengthValid || rawWithTerminatorLen !== 106) {
    issues.push(
      makeIssue(
        'error',
        'ISA_FIXED_LENGTH',
        `ISA interchange header must be exactly 106 characters including segment terminator (found ${rawWithTerminatorLen}).`,
        { segmentIndex: seg.index, segmentId: 'ISA' }
      )
    );
  }

  if (elemCount === 16) {
    for (let i = 0; i < ISA_FIXED_LENGTHS.length; i += 1) {
      const expected = ISA_FIXED_LENGTHS[i];
      const actual = els[i + 1].length;
      if (actual !== expected) {
        const elNum = String(i + 1).padStart(2, '0');
        issues.push(
          makeIssue(
            'error',
            'ISA_ELEMENT_WIDTH',
            `ISA${elNum} must be fixed width ${expected} characters (found ${actual}: "${els[i + 1]}").`,
            { segmentIndex: seg.index, segmentId: 'ISA' }
          )
        );
      }
    }

    if (!/^\d{6}$/.test(els[9])) {
      issues.push(
        makeIssue('error', 'ISA_INVALID_DATE', `ISA09 interchange date must be YYMMDD (found "${els[9]}").`, {
          segmentIndex: seg.index,
          segmentId: 'ISA',
        })
      );
    }
    if (!/^\d{4}$/.test(els[10])) {
      issues.push(
        makeIssue('error', 'ISA_INVALID_TIME', `ISA10 interchange time must be HHMM (found "${els[10]}").`, {
          segmentIndex: seg.index,
          segmentId: 'ISA',
        })
      );
    }
    if (!/^\d{9}$/.test(els[13])) {
      issues.push(
        makeIssue(
          'error',
          'ISA_INVALID_CONTROL_NUMBER',
          `ISA13 interchange control number must be 9 numeric digits (found "${els[13]}").`,
          { segmentIndex: seg.index, segmentId: 'ISA' }
        )
      );
    }
    if (!['P', 'T', 'I'].includes(els[15])) {
      issues.push(
        makeIssue(
          'warning',
          'ISA_USAGE_INDICATOR',
          `ISA15 usage indicator is usually P (Production), T (Test), or I (Information) (found "${els[15]}").`,
          { segmentIndex: seg.index, segmentId: 'ISA' }
        )
      );
    }
  }

  return {
    authorizationQualifier: (els[1] || '').trim(),
    securityQualifier: (els[3] || '').trim(),
    senderQualifier: (els[5] || '').trim(),
    senderId: (els[6] || '').trim(),
    receiverQualifier: (els[7] || '').trim(),
    receiverId: (els[8] || '').trim(),
    date: (els[9] || '').trim(),
    time: (els[10] || '').trim(),
    repetitionSeparator: els[11] || '',
    version: (els[12] || '').trim(),
    controlNumber: (els[13] || '').trim(),
    ackRequested: (els[14] || '').trim(),
    usageIndicator: (els[15] || '').trim(),
    subElementSeparator: els[16] || '',
  };
}

function parseParties(segments) {
  const parties = [];
  let current = null;
  for (const seg of segments) {
    if (seg.id === 'N1') {
      current = {
        entityCode: (seg.elements[1] || '').trim(),
        entityRole: CODE_TABLES.entityCodes[(seg.elements[1] || '').trim()] || (seg.elements[1] || '').trim(),
        name: (seg.elements[2] || '').trim(),
        idQualifier: (seg.elements[3] || '').trim() || null,
        idCode: (seg.elements[4] || '').trim() || null,
        address: [],
        city: null,
        state: null,
        postalCode: null,
        country: null,
        segmentIndex: seg.index,
      };
      parties.push(current);
    } else if (seg.id === 'N3' && current) {
      if (seg.elements[1]) current.address.push(seg.elements[1].trim());
      if (seg.elements[2]) current.address.push(seg.elements[2].trim());
    } else if (seg.id === 'N4' && current) {
      current.city = (seg.elements[1] || '').trim() || null;
      current.state = (seg.elements[2] || '').trim() || null;
      current.postalCode = (seg.elements[3] || '').trim() || null;
      current.country = (seg.elements[4] || '').trim() || null;
    } else if (['S5', 'LX', 'L3', 'SE', 'B2', 'B10', 'B3', 'Q5'].includes(seg.id)) {
      current = null;
    }
  }
  return parties;
}

function validate204(tx, issues) {
  const segs = tx.segments;
  const ctx = { transactionSet: '204', controlNumber: tx.controlNumber };
  const b2 = segs.find((s) => s.id === 'B2');
  const b2a = segs.find((s) => s.id === 'B2A');
  const l11s = segs.filter((s) => s.id === 'L11');
  const l3 = segs.find((s) => s.id === 'L3');

  if (!b2) {
    issues.push(makeIssue('error', 'EDI204_MISSING_B2', 'EDI 204 requires mandatory B2 (Beginning Segment for Shipment Information).', ctx));
  } else {
    if (!(b2.elements[2] || '').trim()) {
      issues.push(makeIssue('error', 'EDI204_MISSING_SCAC', 'EDI 204 B202 (Standard Carrier Alpha Code / SCAC) is required.', { ...ctx, segmentIndex: b2.index, segmentId: 'B2' }));
    }
    if (!(b2.elements[4] || '').trim()) {
      issues.push(makeIssue('error', 'EDI204_MISSING_SHIPMENT_ID', 'EDI 204 B204 (Shipment Identification Number) is required.', { ...ctx, segmentIndex: b2.index, segmentId: 'B2' }));
    }
    if (!(b2.elements[6] || '').trim()) {
      issues.push(makeIssue('warning', 'EDI204_MISSING_PAYMENT_METHOD', 'EDI 204 B206 (Shipment Method of Payment, e.g., PP/CC/TP) is missing.', { ...ctx, segmentIndex: b2.index, segmentId: 'B2' }));
    }
  }

  let purposeCode = null;
  if (!b2a) {
    issues.push(makeIssue('error', 'EDI204_MISSING_B2A', 'EDI 204 requires mandatory B2A (Set Purpose) segment.', ctx));
  } else {
    purposeCode = (b2a.elements[1] || '').trim();
    if (!purposeCode || !CODE_TABLES.b2aPurposeCodes[purposeCode]) {
      issues.push(makeIssue('error', 'EDI204_INVALID_B2A01', `EDI 204 B2A01 purpose code "${purposeCode}" is not a standard tender purpose (00/01/04/05/06).`, { ...ctx, segmentIndex: b2a.index, segmentId: 'B2A' }));
    }
  }

  if (l11s.length === 0) {
    issues.push(makeIssue('warning', 'EDI204_MISSING_L11', 'EDI 204 contains no L11 business reference numbers (e.g., BM BOL, PO Purchase Order).', ctx));
  } else {
    for (const l11 of l11s) {
      if (!(l11.elements[1] || '').trim() || !(l11.elements[2] || '').trim()) {
        issues.push(makeIssue('error', 'EDI204_INCOMPLETE_L11', 'EDI 204 L11 segment requires both L1101 (Reference ID) and L1102 (Qualifier).', { ...ctx, segmentIndex: l11.index, segmentId: 'L11' }));
      }
    }
  }

  // Parse S5 stop loops
  const stops = [];
  let currentStop = null;
  let currentStopParty = null;
  for (const seg of segs) {
    if (seg.id === 'S5') {
      currentStop = {
        stopSequence: (seg.elements[1] || '').trim(),
        stopReasonCode: (seg.elements[2] || '').trim(),
        stopReason: CODE_TABLES.s5StopReasonCodes[(seg.elements[2] || '').trim()] || (seg.elements[2] || '').trim(),
        weight: seg.elements[3] ? Number(seg.elements[3]) : null,
        weightUnit: (seg.elements[4] || '').trim() || null,
        unitsShipped: seg.elements[5] ? Number(seg.elements[5]) : null,
        unitCode: (seg.elements[6] || '').trim() || null,
        dates: [],
        party: null,
        orders: [],
        segmentIndex: seg.index,
      };
      stops.push(currentStop);
      currentStopParty = null;
    } else if (seg.id === 'L3' || seg.id === 'SE') {
      currentStop = null;
      currentStopParty = null;
    } else if (currentStop) {
      if (seg.id === 'G62') {
        currentStop.dates.push({
          qualifier: (seg.elements[1] || '').trim(),
          date: (seg.elements[2] || '').trim(),
          timeQualifier: (seg.elements[3] || '').trim() || null,
          time: (seg.elements[4] || '').trim() || null,
        });
      } else if (seg.id === 'N1') {
        currentStopParty = {
          entityCode: (seg.elements[1] || '').trim(),
          name: (seg.elements[2] || '').trim(),
          address: [],
          city: null,
          state: null,
          postalCode: null,
        };
        currentStop.party = currentStopParty;
      } else if (seg.id === 'N3' && currentStopParty) {
        if (seg.elements[1]) currentStopParty.address.push(seg.elements[1].trim());
      } else if (seg.id === 'N4' && currentStopParty) {
        currentStopParty.city = (seg.elements[1] || '').trim() || null;
        currentStopParty.state = (seg.elements[2] || '').trim() || null;
        currentStopParty.postalCode = (seg.elements[3] || '').trim() || null;
      } else if (seg.id === 'OID') {
        currentStop.orders.push({
          orderId: (seg.elements[1] || '').trim(),
          purchaseOrder: (seg.elements[2] || '').trim() || null,
          quantity: seg.elements[5] ? Number(seg.elements[5]) : null,
          weight: seg.elements[7] ? Number(seg.elements[7]) : null,
        });
      }
    }
  }

  if (stops.length === 0) {
    issues.push(makeIssue('error', 'EDI204_MISSING_S5', 'EDI 204 requires at least one S5 (Stop-Off Details) loop.', ctx));
  } else if (stops.length < 2 && purposeCode !== '01') {
    issues.push(makeIssue('warning', 'EDI204_SINGLE_STOP', 'EDI 204 load tender normally contains at least 2 S5 stops (pickup and delivery).', ctx));
  }

  const seenStopSeq = new Set();
  for (let i = 0; i < stops.length; i += 1) {
    const st = stops[i];
    const seqNum = parseInt(st.stopSequence, 10);
    if (!/^\d+$/.test(st.stopSequence) || seqNum < 1) {
      issues.push(makeIssue('error', 'EDI204_INVALID_S501', `S501 stop sequence number must be a positive integer (found "${st.stopSequence}").`, { ...ctx, segmentIndex: st.segmentIndex, segmentId: 'S5' }));
    } else {
      if (seenStopSeq.has(seqNum)) {
        issues.push(makeIssue('error', 'EDI204_DUPLICATE_S501', `Duplicate S501 stop sequence number ${seqNum}.`, { ...ctx, segmentIndex: st.segmentIndex, segmentId: 'S5' }));
      }
      seenStopSeq.add(seqNum);
      if (seqNum !== i + 1) {
        issues.push(makeIssue('warning', 'EDI204_NONSEQUENTIAL_S501', `S501 stop sequence expected ${i + 1} but found ${seqNum}.`, { ...ctx, segmentIndex: st.segmentIndex, segmentId: 'S5' }));
      }
    }
    if (!st.stopReasonCode) {
      issues.push(makeIssue('error', 'EDI204_MISSING_S502', `S5 stop #${st.stopSequence || i + 1} is missing S502 stop reason code.`, { ...ctx, segmentIndex: st.segmentIndex, segmentId: 'S5' }));
    }
    if (!st.party || !st.party.name) {
      issues.push(makeIssue('warning', 'EDI204_STOP_MISSING_N1', `S5 stop #${st.stopSequence || i + 1} has no N1 facility/party name.`, { ...ctx, segmentIndex: st.segmentIndex, segmentId: 'S5' }));
    } else if (!st.party.city || !st.party.state) {
      issues.push(makeIssue('warning', 'EDI204_STOP_MISSING_N4', `S5 stop #${st.stopSequence || i + 1} (${st.party.name}) is missing N4 city/state.`, { ...ctx, segmentIndex: st.segmentIndex, segmentId: 'S5' }));
    }
  }

  const parties = parseParties(segs);
  if (parties.length === 0) {
    issues.push(makeIssue('error', 'EDI204_MISSING_N1', 'EDI 204 requires N1 entity identification (Shipper/Consignee/Bill-To).', ctx));
  }

  let totals = null;
  if (!l3) {
    issues.push(makeIssue('warning', 'EDI204_MISSING_L3', 'EDI 204 is missing L3 (Total Weight and Charges) summary segment.', ctx));
  } else {
    const weight = l3.elements[1] ? Number(l3.elements[1]) : null;
    const charge = l3.elements[5] ? Number(l3.elements[5]) : null;
    if (l3.elements[1] && Number.isNaN(weight)) {
      issues.push(makeIssue('error', 'EDI204_INVALID_L301', `L301 total weight is not numeric ("${l3.elements[1]}").`, { ...ctx, segmentIndex: l3.index, segmentId: 'L3' }));
    }
    totals = {
      weight,
      weightQualifier: (l3.elements[2] || '').trim() || null,
      freightRate: l3.elements[3] ? Number(l3.elements[3]) : null,
      rateQualifier: (l3.elements[4] || '').trim() || null,
      charge: Number.isNaN(charge) ? null : charge,
      ladingQuantity: l3.elements[11] ? Number(l3.elements[11]) : null,
    };
  }

  return {
    scac: b2 ? (b2.elements[2] || '').trim() : null,
    shipmentId: b2 ? (b2.elements[4] || '').trim() : null,
    paymentMethod: b2 ? (b2.elements[6] || '').trim() : null,
    purposeCode,
    purpose: purposeCode ? CODE_TABLES.b2aPurposeCodes[purposeCode] || purposeCode : null,
    references: l11s.map((s) => ({
      id: (s.elements[1] || '').trim(),
      qualifier: (s.elements[2] || '').trim(),
      description: (s.elements[3] || '').trim() || null,
    })),
    parties,
    stops,
    totals,
  };
}

function validate990(tx, issues) {
  const segs = tx.segments;
  const ctx = { transactionSet: '990', controlNumber: tx.controlNumber };
  const b1 = segs.find((s) => s.id === 'B1');
  const l11s = segs.filter((s) => s.id === 'L11');
  const n9s = segs.filter((s) => s.id === 'N9');
  const k1s = segs.filter((s) => s.id === 'K1');

  let actionCode = null;
  if (!b1) {
    issues.push(makeIssue('error', 'EDI990_MISSING_B1', 'EDI 990 requires mandatory B1 (Beginning Segment for Booking or Pick-up/Delivery).', ctx));
  } else {
    if (!(b1.elements[1] || '').trim()) {
      issues.push(makeIssue('error', 'EDI990_MISSING_SCAC', 'EDI 990 B101 (Carrier SCAC) is required.', { ...ctx, segmentIndex: b1.index, segmentId: 'B1' }));
    }
    if (!(b1.elements[2] || '').trim()) {
      issues.push(makeIssue('error', 'EDI990_MISSING_SHIPMENT_ID', 'EDI 990 B102 (Shipment Identification Number) is required.', { ...ctx, segmentIndex: b1.index, segmentId: 'B1' }));
    }
    if (b1.elements[3] && !isValidDate8(b1.elements[3].trim())) {
      issues.push(makeIssue('error', 'EDI990_INVALID_B103_DATE', `EDI 990 B103 date must be YYYYMMDD (found "${b1.elements[3]}").`, { ...ctx, segmentIndex: b1.index, segmentId: 'B1' }));
    }
    actionCode = (b1.elements[4] || '').trim();
    if (!['A', 'D', 'E'].includes(actionCode)) {
      issues.push(
        makeIssue(
          'error',
          'EDI990_INVALID_B104_ACTION',
          `EDI 990 B104 Reservation Action Code must be A (Accept), D (Decline), or E (Conditional) (found "${actionCode}").`,
          { ...ctx, segmentIndex: b1.index, segmentId: 'B1' }
        )
      );
    }
  }

  if (l11s.length === 0 && n9s.length === 0) {
    issues.push(makeIssue('error', 'EDI990_MISSING_L11', 'EDI 990 requires an L11 (or legacy N9) business reference segment linking back to the tender.', ctx));
  } else {
    for (const l11 of l11s) {
      if (!(l11.elements[1] || '').trim() || !(l11.elements[2] || '').trim()) {
        issues.push(makeIssue('error', 'EDI990_INCOMPLETE_L11', 'EDI 990 L11 requires both L1101 (Reference ID) and L1102 (Qualifier).', { ...ctx, segmentIndex: l11.index, segmentId: 'L11' }));
      }
    }
  }

  return {
    scac: b1 ? (b1.elements[1] || '').trim() : null,
    shipmentId: b1 ? (b1.elements[2] || '').trim() : null,
    date: b1 ? (b1.elements[3] || '').trim() || null : null,
    actionCode,
    action: actionCode ? CODE_TABLES.b1ActionCodes[actionCode] || actionCode : null,
    references: [
      ...l11s.map((s) => ({ segment: 'L11', id: (s.elements[1] || '').trim(), qualifier: (s.elements[2] || '').trim() })),
      ...n9s.map((s) => ({ segment: 'N9', qualifier: (s.elements[1] || '').trim(), id: (s.elements[2] || '').trim() })),
    ],
    remarks: k1s.map((s) => [s.elements[1], s.elements[2]].filter(Boolean).join(' ').trim()),
  };
}

function validate214(tx, issues) {
  const segs = tx.segments;
  const ctx = { transactionSet: '214', controlNumber: tx.controlNumber };
  const b10 = segs.find((s) => s.id === 'B10');
  const l11s = segs.filter((s) => s.id === 'L11');
  const at7s = segs.filter((s) => s.id === 'AT7');
  const ms1s = segs.filter((s) => s.id === 'MS1');
  const ms2s = segs.filter((s) => s.id === 'MS2');

  if (!b10) {
    issues.push(makeIssue('error', 'EDI214_MISSING_B10', 'EDI 214 requires mandatory B10 (Beginning Segment for Transportation Carrier Shipment Status).', ctx));
  } else {
    if (!(b10.elements[1] || '').trim()) {
      issues.push(makeIssue('error', 'EDI214_MISSING_REF_ID', 'EDI 214 B1001 (Reference Identification / PRO) is required.', { ...ctx, segmentIndex: b10.index, segmentId: 'B10' }));
    }
    if (!(b10.elements[2] || '').trim()) {
      issues.push(makeIssue('error', 'EDI214_MISSING_SHIPMENT_ID', 'EDI 214 B1002 (Shipment Identification Number) is required.', { ...ctx, segmentIndex: b10.index, segmentId: 'B10' }));
    }
    if (!(b10.elements[3] || '').trim()) {
      issues.push(makeIssue('error', 'EDI214_MISSING_SCAC', 'EDI 214 B1003 (Carrier SCAC) is required.', { ...ctx, segmentIndex: b10.index, segmentId: 'B10' }));
    }
  }

  if (l11s.length === 0) {
    issues.push(makeIssue('warning', 'EDI214_MISSING_L11', 'EDI 214 has no L11 reference numbers (e.g., BM BOL, PO).', ctx));
  }

  if (at7s.length === 0) {
    issues.push(makeIssue('error', 'EDI214_MISSING_AT7', 'EDI 214 requires at least one AT7 (Shipment Status Details) segment.', ctx));
  }

  const events = [];
  let currentEvent = null;
  for (const seg of segs) {
    if (seg.id === 'AT7') {
      const statusCode = (seg.elements[1] || '').trim();
      const reasonCode = (seg.elements[2] || '').trim();
      const apptStatusCode = (seg.elements[3] || '').trim();
      const apptReasonCode = (seg.elements[4] || '').trim();
      const dateVal = (seg.elements[5] || '').trim();
      const timeVal = (seg.elements[6] || '').trim();
      const timeCode = (seg.elements[7] || '').trim();

      if (!statusCode && !apptStatusCode) {
        issues.push(makeIssue('error', 'EDI214_AT7_NO_STATUS', 'AT7 must supply either AT701 (Shipment Status Code) or AT703 (Appointment Status Code).', { ...ctx, segmentIndex: seg.index, segmentId: 'AT7' }));
      }
      if (statusCode && !reasonCode) {
        issues.push(makeIssue('error', 'EDI214_AT7_MISSING_REASON', `AT7 with status "${statusCode}" requires AT702 status reason code (e.g., NS).`, { ...ctx, segmentIndex: seg.index, segmentId: 'AT7' }));
      }
      if (apptStatusCode && !apptReasonCode) {
        issues.push(makeIssue('error', 'EDI214_AT7_MISSING_APPT_REASON', `AT7 with appointment status "${apptStatusCode}" requires AT704 reason code.`, { ...ctx, segmentIndex: seg.index, segmentId: 'AT7' }));
      }
      if (!dateVal || !isValidDate8(dateVal)) {
        issues.push(makeIssue('error', 'EDI214_AT7_INVALID_DATE', `AT705 event date must be valid YYYYMMDD (found "${dateVal}").`, { ...ctx, segmentIndex: seg.index, segmentId: 'AT7' }));
      }
      if (timeVal && !/^\d{4}(\d{2}(\d{2})?)?$/.test(timeVal)) {
        issues.push(makeIssue('error', 'EDI214_AT7_INVALID_TIME', `AT706 event time must be HHMM/HHMMSS (found "${timeVal}").`, { ...ctx, segmentIndex: seg.index, segmentId: 'AT7' }));
      }

      currentEvent = {
        statusCode: statusCode || apptStatusCode,
        statusDescription: CODE_TABLES.at7StatusCodes[statusCode || apptStatusCode] || (statusCode || apptStatusCode),
        reasonCode: reasonCode || apptReasonCode,
        reasonDescription: CODE_TABLES.at7ReasonCodes[reasonCode || apptReasonCode] || (reasonCode || apptReasonCode),
        date: dateVal,
        time: timeVal || null,
        timeCode: timeCode || null,
        location: null,
        equipment: null,
        segmentIndex: seg.index,
      };
      events.push(currentEvent);
    } else if (seg.id === 'MS1' && currentEvent) {
      const city = (seg.elements[1] || '').trim();
      const state = (seg.elements[2] || '').trim();
      const country = (seg.elements[3] || '').trim();
      const lon = (seg.elements[4] || '').trim();
      const lat = (seg.elements[5] || '').trim();
      if (!city && (!lon || !lat)) {
        issues.push(makeIssue('error', 'EDI214_MS1_INCOMPLETE', 'MS1 location segment requires MS101 city/MS102 state or MS104/MS105 coordinates.', { ...ctx, segmentIndex: seg.index, segmentId: 'MS1' }));
      }
      currentEvent.location = { city: city || null, state: state || null, country: country || null, longitude: lon || null, latitude: lat || null };
    } else if (seg.id === 'MS2' && currentEvent) {
      const equipScac = (seg.elements[1] || '').trim();
      const equipNumber = (seg.elements[2] || '').trim();
      const equipType = (seg.elements[3] || '').trim();
      if (!equipScac || !equipNumber) {
        issues.push(makeIssue('error', 'EDI214_MS2_INCOMPLETE', 'MS2 equipment segment requires MS201 (SCAC) and MS202 (Equipment Number).', { ...ctx, segmentIndex: seg.index, segmentId: 'MS2' }));
      }
      currentEvent.equipment = { scac: equipScac, number: equipNumber, type: equipType || null };
    }
  }

  if (at7s.length > 0 && ms1s.length === 0) {
    issues.push(makeIssue('warning', 'EDI214_MISSING_MS1', 'EDI 214 has AT7 status events without an MS1 geographic location segment.', ctx));
  }
  if (at7s.length > 0 && ms2s.length === 0) {
    issues.push(makeIssue('warning', 'EDI214_MISSING_MS2', 'EDI 214 has AT7 status events without an MS2 trailer/equipment segment.', ctx));
  }

  return {
    referenceId: b10 ? (b10.elements[1] || '').trim() : null,
    shipmentId: b10 ? (b10.elements[2] || '').trim() : null,
    scac: b10 ? (b10.elements[3] || '').trim() : null,
    references: l11s.map((s) => ({ id: (s.elements[1] || '').trim(), qualifier: (s.elements[2] || '').trim() })),
    events,
  };
}

function validate210(tx, issues) {
  const segs = tx.segments;
  const ctx = { transactionSet: '210', controlNumber: tx.controlNumber };
  const b3 = segs.find((s) => s.id === 'B3');
  const parties = parseParties(segs);
  const l1s = segs.filter((s) => s.id === 'L1');
  const l3 = segs.find((s) => s.id === 'L3');

  let b307Cents = null;
  if (!b3) {
    issues.push(makeIssue('error', 'EDI210_MISSING_B3', 'EDI 210 requires mandatory B3 (Beginning Segment for Carrier Invoice).', ctx));
  } else {
    if (!(b3.elements[2] || '').trim()) {
      issues.push(makeIssue('error', 'EDI210_MISSING_INVOICE_NUM', 'EDI 210 B302 (Invoice Number) is required.', { ...ctx, segmentIndex: b3.index, segmentId: 'B3' }));
    }
    if (!(b3.elements[4] || '').trim()) {
      issues.push(makeIssue('error', 'EDI210_MISSING_PAYMENT_METHOD', 'EDI 210 B304 (Shipment Method of Payment) is required.', { ...ctx, segmentIndex: b3.index, segmentId: 'B3' }));
    }
    if (!isValidDate8((b3.elements[6] || '').trim())) {
      issues.push(makeIssue('error', 'EDI210_INVALID_B306_DATE', `EDI 210 B306 invoice date must be YYYYMMDD (found "${b3.elements[6] || ''}").`, { ...ctx, segmentIndex: b3.index, segmentId: 'B3' }));
    }
    b307Cents = parseN2Cents(b3.elements[7]);
    if (b307Cents === null) {
      issues.push(makeIssue('error', 'EDI210_INVALID_B307_AMOUNT', `EDI 210 B307 Net Amount Due (N2 implied-decimal cents) is missing or non-numeric ("${b3.elements[7] || ''}").`, { ...ctx, segmentIndex: b3.index, segmentId: 'B3' }));
    }
    if (!(b3.elements[11] || '').trim()) {
      issues.push(makeIssue('error', 'EDI210_MISSING_SCAC', 'EDI 210 B311 (Carrier SCAC) is required.', { ...ctx, segmentIndex: b3.index, segmentId: 'B3' }));
    }
  }

  if (parties.length === 0) {
    issues.push(makeIssue('error', 'EDI210_MISSING_N1', 'EDI 210 requires at least one N1 entity loop (Shipper, Consignee, or Bill-To).', ctx));
  }

  // Parse LX / L5 / L0 / L1 charge lines
  const chargeLines = [];
  let currentLine = null;
  let l1SumCents = 0;

  for (const seg of segs) {
    if (seg.id === 'LX') {
      currentLine = {
        lineNumber: (seg.elements[1] || '').trim(),
        description: null,
        weight: null,
        billedQty: null,
        rate: null,
        rateQualifier: null,
        chargeCents: null,
        chargeDollars: null,
        chargeCode: null,
      };
      chargeLines.push(currentLine);
    } else if (seg.id === 'L5') {
      if (!currentLine) {
        currentLine = { lineNumber: String(chargeLines.length + 1), description: null, weight: null, billedQty: null, rate: null, rateQualifier: null, chargeCents: null, chargeDollars: null, chargeCode: null };
        chargeLines.push(currentLine);
      }
      currentLine.description = (seg.elements[2] || '').trim() || null;
    } else if (seg.id === 'L0' && currentLine) {
      currentLine.billedQty = seg.elements[2] ? Number(seg.elements[2]) : null;
      currentLine.weight = seg.elements[4] ? Number(seg.elements[4]) : null;
    } else if (seg.id === 'L1') {
      if (!currentLine) {
        currentLine = { lineNumber: String(chargeLines.length + 1), description: null, weight: null, billedQty: null, rate: null, rateQualifier: null, chargeCents: null, chargeDollars: null, chargeCode: null };
        chargeLines.push(currentLine);
      }
      const cents = parseN2Cents(seg.elements[4]);
      if (cents === null) {
        issues.push(makeIssue('error', 'EDI210_INVALID_L104_CHARGE', `EDI 210 L104 line charge (N2 implied-decimal cents) is missing or invalid ("${seg.elements[4] || ''}").`, { ...ctx, segmentIndex: seg.index, segmentId: 'L1' }));
      } else {
        l1SumCents += cents;
      }
      currentLine.rate = seg.elements[2] ? Number(seg.elements[2]) : null;
      currentLine.rateQualifier = (seg.elements[3] || '').trim() || null;
      currentLine.chargeCents = cents;
      currentLine.chargeDollars = centsToDollars(cents);
      currentLine.chargeCode = (seg.elements[8] || '').trim() || null;
      if (!currentLine.description && seg.elements[12]) {
        currentLine.description = seg.elements[12].trim();
      }
    }
  }

  if (l1s.length === 0) {
    issues.push(makeIssue('error', 'EDI210_MISSING_L1', 'EDI 210 requires at least one L1 (Rate and Charges) line segment.', ctx));
  }

  let l305Cents = null;
  if (!l3) {
    issues.push(makeIssue('error', 'EDI210_MISSING_L3', 'EDI 210 requires mandatory L3 (Total Weight and Charges) summary segment.', ctx));
  } else if ((l3.elements[5] || '').trim()) {
    l305Cents = parseN2Cents(l3.elements[5]);
    if (l305Cents === null) {
      issues.push(makeIssue('error', 'EDI210_INVALID_L305_CHARGE', `EDI 210 L305 total charge is non-numeric ("${l3.elements[5]}").`, { ...ctx, segmentIndex: l3.index, segmentId: 'L3' }));
    }
  }

  // Reconciliation: SUM(L104) == B307 == L305
  if (l1s.length > 0 && b307Cents !== null && l1SumCents !== b307Cents) {
    issues.push(
      makeIssue(
        'error',
        'EDI210_L1_B307_MISMATCH',
        `EDI 210 charge reconciliation failed: SUM(L104) = $${centsToDollars(l1SumCents).toFixed(2)} (${l1SumCents} cents) != B307 Net Amount Due $${centsToDollars(b307Cents).toFixed(2)} (${b307Cents} cents).`,
        { ...ctx, segmentIndex: b3 ? b3.index : null, segmentId: 'B3' }
      )
    );
  }

  if (l3 && l305Cents !== null) {
    if (b307Cents !== null && l305Cents !== b307Cents) {
      issues.push(
        makeIssue(
          'error',
          'EDI210_L305_B307_MISMATCH',
          `EDI 210 L305 total charge $${centsToDollars(l305Cents).toFixed(2)} does not match B307 Net Amount Due $${centsToDollars(b307Cents).toFixed(2)}.`,
          { ...ctx, segmentIndex: l3.index, segmentId: 'L3' }
        )
      );
    } else if (l1s.length > 0 && l305Cents !== l1SumCents) {
      issues.push(
        makeIssue(
          'error',
          'EDI210_L305_L1_MISMATCH',
          `EDI 210 L305 total charge $${centsToDollars(l305Cents).toFixed(2)} does not match SUM(L104) $${centsToDollars(l1SumCents).toFixed(2)}.`,
          { ...ctx, segmentIndex: l3.index, segmentId: 'L3' }
        )
      );
    }
  }

  return {
    invoiceNumber: b3 ? (b3.elements[2] || '').trim() : null,
    shipmentId: b3 ? (b3.elements[3] || '').trim() || null : null,
    paymentMethod: b3 ? (b3.elements[4] || '').trim() : null,
    invoiceDate: b3 ? (b3.elements[6] || '').trim() : null,
    netAmountDueDollars: centsToDollars(b307Cents),
    netAmountDueCents: b307Cents,
    scac: b3 ? (b3.elements[11] || '').trim() : null,
    parties,
    chargeLines,
    reconciliation: {
      l1SumDollars: centsToDollars(l1SumCents),
      l1SumCents,
      b307Dollars: centsToDollars(b307Cents),
      l305Dollars: centsToDollars(l305Cents),
      balanced: b307Cents !== null && l1SumCents === b307Cents && (l305Cents === null || l305Cents === b307Cents),
    },
  };
}

function validate997(tx, issues) {
  const segs = tx.segments;
  const ctx = { transactionSet: '997', controlNumber: tx.controlNumber };
  const ak1 = segs.find((s) => s.id === 'AK1');
  const ak9 = segs.find((s) => s.id === 'AK9');

  if (!ak1) {
    issues.push(makeIssue('error', 'EDI997_MISSING_AK1', 'EDI 997 requires mandatory AK1 (Functional Group Response Header).', ctx));
  } else {
    if (!(ak1.elements[1] || '').trim()) {
      issues.push(makeIssue('error', 'EDI997_MISSING_AK101', 'EDI 997 AK101 (Acknowledged Functional Identifier Code) is required.', { ...ctx, segmentIndex: ak1.index, segmentId: 'AK1' }));
    }
    if (!(ak1.elements[2] || '').trim()) {
      issues.push(makeIssue('error', 'EDI997_MISSING_AK102', 'EDI 997 AK102 (Acknowledged Group Control Number) is required.', { ...ctx, segmentIndex: ak1.index, segmentId: 'AK1' }));
    }
  }

  // Parse AK2/AK3/AK4/AK5 loops
  const txResponses = [];
  let currentResp = null;
  for (const seg of segs) {
    if (seg.id === 'AK2') {
      currentResp = {
        transactionSetId: (seg.elements[1] || '').trim(),
        controlNumber: (seg.elements[2] || '').trim(),
        statusCode: null,
        status: null,
        syntaxErrors: [],
      };
      txResponses.push(currentResp);
    } else if (seg.id === 'AK3' && currentResp) {
      currentResp.syntaxErrors.push({
        type: 'segment',
        segmentId: (seg.elements[1] || '').trim(),
        position: (seg.elements[2] || '').trim(),
        errorCode: (seg.elements[4] || '').trim() || null,
      });
    } else if (seg.id === 'AK4' && currentResp) {
      currentResp.syntaxErrors.push({
        type: 'element',
        elementPosition: (seg.elements[1] || '').trim(),
        referenceNumber: (seg.elements[2] || '').trim() || null,
        errorCode: (seg.elements[3] || '').trim() || null,
        badData: (seg.elements[4] || '').trim() || null,
      });
    } else if (seg.id === 'AK5' && currentResp) {
      const code = (seg.elements[1] || '').trim();
      currentResp.statusCode = code;
      currentResp.status = CODE_TABLES.ak5StatusCodes[code] || code;
      if (!CODE_TABLES.ak5StatusCodes[code]) {
        issues.push(makeIssue('error', 'EDI997_INVALID_AK501', `EDI 997 AK501 acknowledgment code "${code}" is invalid.`, { ...ctx, segmentIndex: seg.index, segmentId: 'AK5' }));
      }
    }
  }

  let ak9Summary = null;
  if (!ak9) {
    issues.push(makeIssue('error', 'EDI997_MISSING_AK9', 'EDI 997 requires mandatory AK9 (Functional Group Response Trailer).', ctx));
  } else {
    const statusCode = (ak9.elements[1] || '').trim();
    const included = parseInt(ak9.elements[2], 10);
    const received = parseInt(ak9.elements[3], 10);
    const accepted = parseInt(ak9.elements[4], 10);

    if (!CODE_TABLES.ak9StatusCodes[statusCode]) {
      issues.push(makeIssue('error', 'EDI997_INVALID_AK901', `EDI 997 AK901 status code "${statusCode}" must be A, E, M, P, R, W, or X.`, { ...ctx, segmentIndex: ak9.index, segmentId: 'AK9' }));
    }
    if (Number.isNaN(included) || Number.isNaN(received) || Number.isNaN(accepted)) {
      issues.push(makeIssue('error', 'EDI997_INVALID_AK9_COUNTS', 'EDI 997 AK902 (included), AK903 (received), and AK904 (accepted) must all be non-negative integers.', { ...ctx, segmentIndex: ak9.index, segmentId: 'AK9' }));
    } else {
      if (accepted > received || received > included) {
        issues.push(makeIssue('error', 'EDI997_AK9_COUNT_LOGIC', `EDI 997 AK9 counts are inconsistent: accepted (${accepted}) <= received (${received}) <= included (${included}) violated.`, { ...ctx, segmentIndex: ak9.index, segmentId: 'AK9' }));
      }
      if (statusCode === 'A' && accepted !== included) {
        issues.push(makeIssue('error', 'EDI997_AK9_ACCEPTED_MISMATCH', `EDI 997 AK901 is 'A' (Accepted) but accepted (${accepted}) != included (${included}).`, { ...ctx, segmentIndex: ak9.index, segmentId: 'AK9' }));
      }
    }
    ak9Summary = {
      statusCode,
      status: CODE_TABLES.ak9StatusCodes[statusCode] || statusCode,
      includedCount: Number.isNaN(included) ? null : included,
      receivedCount: Number.isNaN(received) ? null : received,
      acceptedCount: Number.isNaN(accepted) ? null : accepted,
    };
  }

  return {
    acknowledgedGroupId: ak1 ? (ak1.elements[1] || '').trim() : null,
    acknowledgedGroupControlNumber: ak1 ? (ak1.elements[2] || '').trim() : null,
    transactionResponses: txResponses,
    groupResponse: ak9Summary,
  };
}

function validate322(tx, issues) {
  const segs = tx.segments;
  const ctx = { transactionSet: '322', controlNumber: tx.controlNumber };
  const q5 = segs.find((s) => s.id === 'Q5');
  const n7s = segs.filter((s) => s.id === 'N7');
  const w2s = segs.filter((s) => s.id === 'W2');
  const r4s = segs.filter((s) => s.id === 'R4');
  const m7s = segs.filter((s) => s.id === 'M7');

  if (!q5) {
    issues.push(makeIssue('error', 'EDI322_MISSING_Q5', 'EDI 322 requires mandatory Q5 (Status Details) segment for intermodal gate/ramp activity.', ctx));
  } else {
    const statusCode = (q5.elements[1] || '').trim();
    const dateVal = (q5.elements[2] || '').trim();
    const timeVal = (q5.elements[3] || '').trim();
    if (!statusCode) {
      issues.push(makeIssue('error', 'EDI322_MISSING_Q501', 'EDI 322 Q501 (Status Code, e.g., I/OA/AR/AV/RL/UR) is required.', { ...ctx, segmentIndex: q5.index, segmentId: 'Q5' }));
    }
    if (!dateVal || !isValidDate8(dateVal)) {
      issues.push(makeIssue('error', 'EDI322_INVALID_Q502_DATE', `EDI 322 Q502 status date must be valid YYYYMMDD (found "${dateVal}").`, { ...ctx, segmentIndex: q5.index, segmentId: 'Q5' }));
    }
    if (timeVal && !/^\d{4}(\d{2})?$/.test(timeVal)) {
      issues.push(makeIssue('error', 'EDI322_INVALID_Q503_TIME', `EDI 322 Q503 status time must be HHMM or HHMMSS (found "${timeVal}").`, { ...ctx, segmentIndex: q5.index, segmentId: 'Q5' }));
    }
  }

  if (n7s.length === 0) {
    issues.push(makeIssue('error', 'EDI322_MISSING_N7', 'EDI 322 requires at least one N7 (Equipment Details — Container/Chassis) segment.', ctx));
  }

  const equipment = n7s.map((s) => {
    const initial = (s.elements[1] || '').trim();
    const number = (s.elements[2] || '').trim();
    if (!initial || !number) {
      issues.push(makeIssue('error', 'EDI322_INCOMPLETE_N7', 'EDI 322 N7 requires N701 (Equipment Initial) and N702 (Equipment Number).', { ...ctx, segmentIndex: s.index, segmentId: 'N7' }));
    }
    return {
      initial,
      number,
      equipmentId: `${initial}${number}`,
      weight: s.elements[3] ? Number(s.elements[3]) : null,
      descriptionCode: (s.elements[11] || '').trim() || null,
      length: (s.elements[15] || '').trim() || null,
      equipmentType: (s.elements[22] || '').trim() || null,
    };
  });

  if (r4s.length === 0 && w2s.length === 0) {
    issues.push(makeIssue('error', 'EDI322_MISSING_R4_OR_W2', 'EDI 322 requires at least one R4 (Port or Terminal) or W2 (Equipment Identification) segment.', ctx));
  }

  const terminals = r4s.map((s) => {
    const fnCode = (s.elements[1] || '').trim();
    const locQual = (s.elements[2] || '').trim();
    const locId = (s.elements[3] || '').trim();
    const portName = (s.elements[4] || '').trim();
    if (!fnCode) {
      issues.push(makeIssue('error', 'EDI322_MISSING_R401', 'EDI 322 R401 (Port or Terminal Function Code) is required.', { ...ctx, segmentIndex: s.index, segmentId: 'R4' }));
    }
    if (!locId && !portName) {
      issues.push(makeIssue('error', 'EDI322_INCOMPLETE_R4', 'EDI 322 R4 requires R403 (Location Identifier) or R404 (Port/Terminal Name).', { ...ctx, segmentIndex: s.index, segmentId: 'R4' }));
    }
    return {
      functionCode: fnCode,
      functionDescription: CODE_TABLES.r4FunctionCodes[fnCode] || fnCode,
      locationQualifier: locQual || null,
      locationId: locId || null,
      portName: portName || null,
      country: (s.elements[5] || '').trim() || null,
      state: (s.elements[8] || '').trim() || null,
    };
  });

  const railEquipment = w2s.map((s) => {
    const initial = (s.elements[1] || '').trim();
    const number = (s.elements[2] || '').trim();
    const descCode = (s.elements[4] || '').trim();
    if (!initial || !number) {
      issues.push(makeIssue('error', 'EDI322_INCOMPLETE_W2', 'EDI 322 W2 requires W201 (Equipment Initial) and W202 (Equipment Number).', { ...ctx, segmentIndex: s.index, segmentId: 'W2' }));
    }
    return {
      initial,
      number,
      commodityCode: (s.elements[3] || '').trim() || null,
      descriptionCode: descCode || null,
      statusCode: (s.elements[5] || '').trim() || null,
      chassisInitial: (s.elements[11] || '').trim() || null,
      chassisNumber: (s.elements[12] || '').trim() || null,
    };
  });

  const q5Code = q5 ? (q5.elements[1] || '').trim() : null;
  return {
    statusCode: q5Code,
    statusDescription: q5Code ? CODE_TABLES.q5StatusCodes[q5Code] || q5Code : null,
    statusDate: q5 ? (q5.elements[2] || '').trim() || null : null,
    statusTime: q5 ? (q5.elements[3] || '').trim() || null : null,
    timeCode: q5 ? (q5.elements[4] || '').trim() || null : null,
    equipment,
    railEquipment,
    terminals,
    seals: m7s.map((s) => (s.elements[1] || '').trim()).filter(Boolean),
  };
}

/**
 * Parse and structurally/semantically validate an ANSI ASC X12 Freight EDI payload.
 */
export function parseX12(raw) {
  const issues = [];

  if (typeof raw !== 'string' || !raw.trim()) {
    issues.push(makeIssue('error', 'EMPTY_INPUT', 'EDI payload is empty or not a string.'));
    return {
      valid: false,
      delimiters: detectDelimiters(''),
      segmentCount: 0,
      interchanges: [],
      transactions: [],
      segments: [],
      errors: issues,
      warnings: [],
      issues,
    };
  }

  const delimiters = detectDelimiters(raw);
  if (!delimiters.detected) {
    issues.push(
      makeIssue(
        'error',
        'MISSING_ISA',
        'Payload must begin with a valid ANSI X12 ISA interchange control header.'
      )
    );
  }

  const segments = splitSegments(raw, delimiters);
  const interchanges = [];
  const transactions = [];

  let currentIsa = null;
  let currentGs = null;
  let currentTx = null;

  for (const seg of segments) {
    if (seg.id === 'ISA') {
      if (currentIsa) {
        issues.push(makeIssue('error', 'UNCLOSED_ISA', 'Encountered a new ISA before the previous ISA was closed by IEA.', { segmentIndex: seg.index, segmentId: 'ISA' }));
      }
      const isaHeader = validateIsaHeader(seg, delimiters, issues);
      currentIsa = {
        header: isaHeader,
        controlNumber: isaHeader.controlNumber,
        segmentIndex: seg.index,
        groups: [],
        trailer: null,
      };
      interchanges.push(currentIsa);
    } else if (seg.id === 'GS') {
      if (!currentIsa) {
        issues.push(makeIssue('error', 'GS_OUTSIDE_ISA', 'GS functional group header appeared outside an ISA interchange.', { segmentIndex: seg.index, segmentId: 'GS' }));
      }
      if (currentGs) {
        issues.push(makeIssue('error', 'UNCLOSED_GS', 'Encountered a new GS before the previous GS was closed by GE.', { segmentIndex: seg.index, segmentId: 'GS' }));
      }
      const gsControl = (seg.elements[6] || '').trim();
      if (!gsControl) {
        issues.push(makeIssue('error', 'GS_MISSING_CONTROL_NUMBER', 'GS06 functional group control number is required.', { segmentIndex: seg.index, segmentId: 'GS' }));
      }
      currentGs = {
        functionalId: (seg.elements[1] || '').trim(),
        senderCode: (seg.elements[2] || '').trim(),
        receiverCode: (seg.elements[3] || '').trim(),
        date: (seg.elements[4] || '').trim(),
        time: (seg.elements[5] || '').trim(),
        controlNumber: gsControl,
        agencyCode: (seg.elements[7] || '').trim(),
        version: (seg.elements[8] || '').trim(),
        segmentIndex: seg.index,
        transactions: [],
        seenStControls: new Set(),
        trailer: null,
      };
      if (currentIsa) currentIsa.groups.push(currentGs);
    } else if (seg.id === 'ST') {
      if (!currentGs) {
        issues.push(makeIssue('error', 'ST_OUTSIDE_GS', 'ST transaction set header appeared outside a GS functional group.', { segmentIndex: seg.index, segmentId: 'ST' }));
      }
      if (currentTx) {
        issues.push(makeIssue('error', 'UNCLOSED_ST', 'Encountered a new ST before the previous ST was closed by SE.', { segmentIndex: seg.index, segmentId: 'ST' }));
      }
      const txSetId = (seg.elements[1] || '').trim();
      const stControl = (seg.elements[2] || '').trim();
      if (!txSetId) {
        issues.push(makeIssue('error', 'ST_MISSING_SET_ID', 'ST01 transaction set identifier code is required.', { segmentIndex: seg.index, segmentId: 'ST' }));
      }
      if (!stControl || stControl.length < 4 || stControl.length > 9) {
        issues.push(makeIssue('error', 'ST_INVALID_CONTROL_NUMBER', `ST02 transaction set control number must be 4-9 characters (found "${stControl}").`, { segmentIndex: seg.index, segmentId: 'ST', transactionSet: txSetId }));
      }
      if (currentGs && stControl) {
        if (currentGs.seenStControls.has(stControl)) {
          issues.push(makeIssue('error', 'DUPLICATE_ST02', `Duplicate ST02 control number "${stControl}" within functional group GS06="${currentGs.controlNumber}".`, { segmentIndex: seg.index, segmentId: 'ST', transactionSet: txSetId, controlNumber: stControl }));
        }
        currentGs.seenStControls.add(stControl);
      }

      const expectedGs01 = CODE_TABLES.functionalGroupByTx[txSetId];
      if (currentGs && expectedGs01 && currentGs.functionalId !== expectedGs01) {
        issues.push(
          makeIssue(
            'error',
            'GS01_TX_MISMATCH',
            `GS01 functional group ID "${currentGs.functionalId}" does not match transaction set ${txSetId} (expected "${expectedGs01}").`,
            { segmentIndex: seg.index, segmentId: 'ST', transactionSet: txSetId, controlNumber: stControl }
          )
        );
      }

      currentTx = {
        transactionSet: txSetId,
        transactionName: CODE_TABLES.transactionNames[txSetId] || `X12 Transaction Set ${txSetId}`,
        controlNumber: stControl,
        functionalGroupId: currentGs ? currentGs.functionalId : null,
        startSegmentIndex: seg.index,
        endSegmentIndex: null,
        declaredSegmentCount: null,
        actualSegmentCount: 1,
        segments: [seg],
        data: null,
      };
      transactions.push(currentTx);
      if (currentGs) currentGs.transactions.push(currentTx);
    } else if (seg.id === 'SE') {
      if (!currentTx) {
        issues.push(makeIssue('error', 'UNEXPECTED_SE', 'SE trailer appeared without an open ST header.', { segmentIndex: seg.index, segmentId: 'SE' }));
        continue;
      }
      currentTx.segments.push(seg);
      currentTx.actualSegmentCount = currentTx.segments.length;
      currentTx.endSegmentIndex = seg.index;

      const declaredCount = parseInt((seg.elements[1] || '').trim(), 10);
      const seControl = (seg.elements[2] || '').trim();
      currentTx.declaredSegmentCount = Number.isNaN(declaredCount) ? null : declaredCount;

      if (Number.isNaN(declaredCount) || declaredCount !== currentTx.actualSegmentCount) {
        issues.push(
          makeIssue(
            'error',
            'SE_SEGMENT_COUNT_MISMATCH',
            `SE01 declared ${seg.elements[1] || 'empty'} segments, but actual inclusive ST..SE count is ${currentTx.actualSegmentCount}.`,
            { segmentIndex: seg.index, segmentId: 'SE', transactionSet: currentTx.transactionSet, controlNumber: currentTx.controlNumber }
          )
        );
      }
      if (seControl !== currentTx.controlNumber) {
        issues.push(
          makeIssue(
            'error',
            'ST_SE_CONTROL_MISMATCH',
            `SE02 control number "${seControl}" does not match ST02 "${currentTx.controlNumber}".`,
            { segmentIndex: seg.index, segmentId: 'SE', transactionSet: currentTx.transactionSet, controlNumber: currentTx.controlNumber }
          )
        );
      }

      // Run transaction-specific semantic validator
      switch (currentTx.transactionSet) {
        case '204':
          currentTx.data = validate204(currentTx, issues);
          break;
        case '990':
          currentTx.data = validate990(currentTx, issues);
          break;
        case '214':
          currentTx.data = validate214(currentTx, issues);
          break;
        case '210':
          currentTx.data = validate210(currentTx, issues);
          break;
        case '997':
          currentTx.data = validate997(currentTx, issues);
          break;
        case '322':
          currentTx.data = validate322(currentTx, issues);
          break;
        default:
          issues.push(
            makeIssue(
              'warning',
              'UNSUPPORTED_TRANSACTION_SET',
              `Transaction set ${currentTx.transactionSet} passed envelope validation; semantic rules are implemented for 204, 990, 214, 210, 997, and 322.`,
              { segmentIndex: seg.index, segmentId: 'SE', transactionSet: currentTx.transactionSet, controlNumber: currentTx.controlNumber }
            )
          );
          break;
      }
      currentTx = null;
    } else if (seg.id === 'GE') {
      if (currentTx) {
        issues.push(makeIssue('error', 'UNCLOSED_ST', `Transaction set ST02="${currentTx.controlNumber}" was not closed by SE before GE.`, { segmentIndex: seg.index, segmentId: 'GE', transactionSet: currentTx.transactionSet, controlNumber: currentTx.controlNumber }));
        currentTx = null;
      }
      if (!currentGs) {
        issues.push(makeIssue('error', 'UNEXPECTED_GE', 'GE trailer appeared without an open GS functional group.', { segmentIndex: seg.index, segmentId: 'GE' }));
        continue;
      }
      const declaredTxCount = parseInt((seg.elements[1] || '').trim(), 10);
      const geControl = (seg.elements[2] || '').trim();
      const actualTxCount = currentGs.transactions.length;
      currentGs.trailer = { declaredTxCount: Number.isNaN(declaredTxCount) ? null : declaredTxCount, actualTxCount, controlNumber: geControl };

      if (Number.isNaN(declaredTxCount) || declaredTxCount !== actualTxCount) {
        issues.push(
          makeIssue(
            'error',
            'GE_TRANSACTION_COUNT_MISMATCH',
            `GE01 declared ${seg.elements[1] || 'empty'} transaction sets, but group GS06="${currentGs.controlNumber}" contains ${actualTxCount}.`,
            { segmentIndex: seg.index, segmentId: 'GE', controlNumber: currentGs.controlNumber }
          )
        );
      }
      if (geControl !== currentGs.controlNumber) {
        issues.push(
          makeIssue(
            'error',
            'GS_GE_CONTROL_MISMATCH',
            `GE02 control number "${geControl}" does not match GS06 "${currentGs.controlNumber}".`,
            { segmentIndex: seg.index, segmentId: 'GE', controlNumber: currentGs.controlNumber }
          )
        );
      }
      currentGs = null;
    } else if (seg.id === 'IEA') {
      if (currentTx) {
        issues.push(makeIssue('error', 'UNCLOSED_ST', `Transaction set ST02="${currentTx.controlNumber}" was not closed by SE before IEA.`, { segmentIndex: seg.index, segmentId: 'IEA' }));
        currentTx = null;
      }
      if (currentGs) {
        issues.push(makeIssue('error', 'UNCLOSED_GS', `Functional group GS06="${currentGs.controlNumber}" was not closed by GE before IEA.`, { segmentIndex: seg.index, segmentId: 'IEA' }));
        currentGs = null;
      }
      if (!currentIsa) {
        issues.push(makeIssue('error', 'UNEXPECTED_IEA', 'IEA trailer appeared without an open ISA interchange.', { segmentIndex: seg.index, segmentId: 'IEA' }));
        continue;
      }
      const declaredGroupCount = parseInt((seg.elements[1] || '').trim(), 10);
      const ieaControl = (seg.elements[2] || '').trim();
      const actualGroupCount = currentIsa.groups.length;
      currentIsa.trailer = { declaredGroupCount: Number.isNaN(declaredGroupCount) ? null : declaredGroupCount, actualGroupCount, controlNumber: ieaControl };

      if (Number.isNaN(declaredGroupCount) || declaredGroupCount !== actualGroupCount) {
        issues.push(
          makeIssue(
            'error',
            'IEA_GROUP_COUNT_MISMATCH',
            `IEA01 declared ${seg.elements[1] || 'empty'} functional groups, but interchange ISA13="${currentIsa.controlNumber}" contains ${actualGroupCount}.`,
            { segmentIndex: seg.index, segmentId: 'IEA', controlNumber: currentIsa.controlNumber }
          )
        );
      }
      if (ieaControl !== currentIsa.controlNumber) {
        issues.push(
          makeIssue(
            'error',
            'ISA_IEA_CONTROL_MISMATCH',
            `IEA02 control number "${ieaControl}" does not match ISA13 "${currentIsa.controlNumber}".`,
            { segmentIndex: seg.index, segmentId: 'IEA', controlNumber: currentIsa.controlNumber }
          )
        );
      }
      currentIsa = null;
    } else if (currentTx) {
      currentTx.segments.push(seg);
      currentTx.actualSegmentCount = currentTx.segments.length;
    } else {
      issues.push(
        makeIssue(
          'error',
          'SEGMENT_OUTSIDE_TRANSACTION',
          `Segment "${seg.id}" appeared outside an ST..SE transaction set envelope.`,
          { segmentIndex: seg.index, segmentId: seg.id }
        )
      );
    }
  }

  if (currentTx) {
    issues.push(makeIssue('error', 'UNCLOSED_ST', `Transaction set ST02="${currentTx.controlNumber}" reached EOF without a closing SE segment.`, { transactionSet: currentTx.transactionSet, controlNumber: currentTx.controlNumber }));
  }
  if (currentGs) {
    issues.push(makeIssue('error', 'UNCLOSED_GS', `Functional group GS06="${currentGs.controlNumber}" reached EOF without a closing GE segment.`, { controlNumber: currentGs.controlNumber }));
  }
  if (currentIsa) {
    issues.push(makeIssue('error', 'UNCLOSED_ISA', `Interchange ISA13="${currentIsa.controlNumber}" reached EOF without a closing IEA segment.`, { controlNumber: currentIsa.controlNumber }));
  }

  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');

  return {
    valid: errors.length === 0,
    delimiters,
    segmentCount: segments.length,
    interchanges: interchanges.map((isa) => ({
      header: isa.header,
      trailer: isa.trailer,
      groupCount: isa.groups.length,
      groups: isa.groups.map((gs) => ({
        functionalId: gs.functionalId,
        senderCode: gs.senderCode,
        receiverCode: gs.receiverCode,
        date: gs.date,
        time: gs.time,
        controlNumber: gs.controlNumber,
        version: gs.version,
        transactionCount: gs.transactions.length,
        trailer: gs.trailer,
      })),
    })),
    transactions: transactions.map((tx) => ({
      transactionSet: tx.transactionSet,
      transactionName: tx.transactionName,
      controlNumber: tx.controlNumber,
      functionalGroupId: tx.functionalGroupId,
      declaredSegmentCount: tx.declaredSegmentCount,
      actualSegmentCount: tx.actualSegmentCount,
      data: tx.data,
    })),
    segments,
    errors,
    warnings,
    issues,
  };
}

/**
 * Validate an ANSI ASC X12 Freight EDI payload and return a concise audit report.
 * Pass `{ strict: true }` to fail when warnings are present.
 */
export function validateX12(raw, options = {}) {
  const strict = Boolean(options.strict);
  const parsed = parseX12(raw);
  const valid = strict ? parsed.errors.length === 0 && parsed.warnings.length === 0 : parsed.valid;
  return {
    valid,
    strict,
    delimiters: parsed.delimiters,
    segmentCount: parsed.segmentCount,
    interchangeCount: parsed.interchanges.length,
    transactionCount: parsed.transactions.length,
    transactions: parsed.transactions,
    errorCount: parsed.errors.length,
    warningCount: parsed.warnings.length,
    errors: parsed.errors,
    warnings: parsed.warnings,
  };
}

export default {
  CODE_TABLES,
  detectDelimiters,
  parseX12,
  validateX12,
};
