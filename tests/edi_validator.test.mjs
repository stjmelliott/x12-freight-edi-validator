import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { detectDelimiters, parseX12, validateX12 } from '../src/edi_validator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SAMPLES = path.join(ROOT, 'samples');
const CLI = path.join(ROOT, 'bin', 'cli.mjs');

function readSample(name) {
  return fs.readFileSync(path.join(SAMPLES, name), 'utf8');
}

test('sample_204.edi passes strict validation and decodes stops, parties, and L3 totals', () => {
  const raw = readSample('sample_204.edi');
  const report = validateX12(raw, { strict: true });
  assert.equal(report.valid, true, JSON.stringify(report.errors.concat(report.warnings)));
  assert.equal(report.delimiters.isaFixedLengthValid, true);
  assert.equal(report.delimiters.isaRawLength, 106);
  assert.equal(report.transactionCount, 1);

  const tx = report.transactions[0];
  assert.equal(tx.transactionSet, '204');
  assert.equal(tx.declaredSegmentCount, 21);
  assert.equal(tx.actualSegmentCount, 21);
  assert.equal(tx.data.scac, 'PRFL');
  assert.equal(tx.data.shipmentId, 'SHP2026120501');
  assert.equal(tx.data.purposeCode, '00');
  assert.equal(tx.data.stops.length, 2);
  assert.equal(tx.data.stops[0].party.city, 'FOREST CITY');
  assert.equal(tx.data.stops[1].party.city, 'JOLIET');
  assert.equal(tx.data.totals.weight, 38400);
});

test('sample_990.edi passes strict validation and decodes accept code A and L11 references', () => {
  const report = validateX12(readSample('sample_990.edi'), { strict: true });
  assert.equal(report.valid, true, JSON.stringify(report.errors.concat(report.warnings)));
  const tx = report.transactions[0];
  assert.equal(tx.transactionSet, '990');
  assert.equal(tx.data.actionCode, 'A');
  assert.equal(tx.data.action, 'Accepted');
  assert.equal(tx.data.references.length, 2);
  assert.equal(tx.data.remarks.length, 1);
});

test('sample_214.edi passes strict validation and decodes AT7 status, MS1 location, and MS2 equipment', () => {
  const report = validateX12(readSample('sample_214.edi'), { strict: true });
  assert.equal(report.valid, true, JSON.stringify(report.errors.concat(report.warnings)));
  const tx = report.transactions[0];
  assert.equal(tx.transactionSet, '214');
  assert.equal(tx.data.scac, 'PRFL');
  assert.equal(tx.data.events.length, 1);
  assert.equal(tx.data.events[0].statusCode, 'AF');
  assert.equal(tx.data.events[0].reasonCode, 'NS');
  assert.equal(tx.data.events[0].location.city, 'FOREST CITY');
  assert.equal(tx.data.events[0].equipment.number, 'TRL53104');
});

test('sample_210.edi passes strict validation and reconciles L1 charge lines with B307 and L305', () => {
  const report = validateX12(readSample('sample_210.edi'), { strict: true });
  assert.equal(report.valid, true, JSON.stringify(report.errors.concat(report.warnings)));
  const tx = report.transactions[0];
  assert.equal(tx.transactionSet, '210');
  assert.equal(tx.data.invoiceNumber, 'INV2026120801');
  assert.equal(tx.data.netAmountDueDollars, 1895);
  assert.equal(tx.data.chargeLines.length, 3);
  assert.equal(tx.data.reconciliation.balanced, true);
  assert.equal(tx.data.reconciliation.l1SumCents, 189500);
  assert.equal(tx.data.reconciliation.l305Dollars, 1895);
});

test('sample_997.edi passes strict validation and decodes AK1/AK2/AK5/AK9 acceptance', () => {
  const report = validateX12(readSample('sample_997.edi'), { strict: true });
  assert.equal(report.valid, true, JSON.stringify(report.errors.concat(report.warnings)));
  const tx = report.transactions[0];
  assert.equal(tx.transactionSet, '997');
  assert.equal(tx.data.acknowledgedGroupId, 'IM');
  assert.equal(tx.data.acknowledgedGroupControlNumber, '21001');
  assert.equal(tx.data.groupResponse.statusCode, 'A');
  assert.equal(tx.data.groupResponse.acceptedCount, 1);
});

test('sample_322.edi passes strict validation and decodes Q5, N7 container, W2 chassis, and R4 ports/ramps', () => {
  const report = validateX12(readSample('sample_322.edi'), { strict: true });
  assert.equal(report.valid, true, JSON.stringify(report.errors.concat(report.warnings)));
  const tx = report.transactions[0];
  assert.equal(tx.transactionSet, '322');
  assert.equal(tx.data.statusCode, 'AV');
  assert.equal(tx.data.equipment[0].equipmentId, 'MSCU482910');
  assert.equal(tx.data.railEquipment[0].chassisInitial, 'CHSZ');
  assert.equal(tx.data.terminals.length, 2);
  assert.equal(tx.data.terminals[0].locationId, 'USLAX');
  assert.equal(tx.data.terminals[1].locationId, 'USCHI');
  assert.deepEqual(tx.data.seals, ['SL8841209']);
});

test('broken_204_se_mismatch.edi fails with SE_SEGMENT_COUNT_MISMATCH', () => {
  const report = validateX12(readSample('broken_204_se_mismatch.edi'));
  assert.equal(report.valid, false);
  const codes = report.errors.map((e) => e.code);
  assert.ok(codes.includes('SE_SEGMENT_COUNT_MISMATCH'), `Expected SE_SEGMENT_COUNT_MISMATCH, got ${codes}`);
  assert.equal(report.transactions[0].declaredSegmentCount, 19);
  assert.equal(report.transactions[0].actualSegmentCount, 21);
});

test('envelope catches ISA fixed-length violation and mismatched ISA13/GS06/ST02 control numbers', () => {
  const broken = [
    'ISA*00* *00* *ZZ*SHORT*02*CARR*261205*0845*U*00401*000000001*0*P*:~',
    'GS*GF*CARR*SHORT*20261205*0845*100*X*004010~',
    'ST*990*0001~',
    'B1*PRFL*SHP1*20261205*A~',
    'L11*BOL1*BM~',
    'SE*4*9999~',
    'GE*2*999~',
    'IEA*2*000000099~',
  ].join('\n');
  const report = validateX12(broken);
  assert.equal(report.valid, false);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('ISA_FIXED_LENGTH'));
  assert.ok(codes.has('ST_SE_CONTROL_MISMATCH'));
  assert.ok(codes.has('GE_TRANSACTION_COUNT_MISMATCH'));
  assert.ok(codes.has('GS_GE_CONTROL_MISMATCH'));
  assert.ok(codes.has('IEA_GROUP_COUNT_MISMATCH'));
  assert.ok(codes.has('ISA_IEA_CONTROL_MISMATCH'));
});

test('envelope catches GS01/ST01 functional group mismatch and duplicate ST02', () => {
  const payload = [
    'ISA*00*          *00*          *02*MIDWESTCARR    *ZZ*NORTHSTARSHP   *261205*0845*U*00401*000000991*0*P*:~',
    'GS*QM*MIDWESTCARR*NORTHSTARSHP*20261205*0845*99002*X*004010~',
    'ST*990*0001~',
    'B1*PRFL*SHP1*20261205*A~',
    'L11*BOL1*BM~',
    'SE*4*0001~',
    'ST*990*0001~',
    'B1*PRFL*SHP2*20261205*D~',
    'L11*BOL2*BM~',
    'SE*4*0001~',
    'GE*2*99002~',
    'IEA*1*000000991~',
  ].join('\n');
  const report = validateX12(payload);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('GS01_TX_MISMATCH'));
  assert.ok(codes.has('DUPLICATE_ST02'));
});

test('EDI 204 catches missing B2, B2A, and S5 stops', () => {
  const broken204 = [
    'ISA*00*          *00*          *ZZ*NORTHSTARSHP   *02*MIDWESTCARR    *261205*0830*U*00401*000000205*0*P*:~',
    'GS*SM*NORTHSTARSHP*MIDWESTCARR*20261205*0830*20402*X*004010~',
    'ST*204*0001~',
    'L11*BOL1*BM~',
    'SE*3*0001~',
    'GE*1*20402~',
    'IEA*1*000000205~',
  ].join('\n');
  const report = validateX12(broken204);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('EDI204_MISSING_B2'));
  assert.ok(codes.has('EDI204_MISSING_B2A'));
  assert.ok(codes.has('EDI204_MISSING_S5'));
  assert.ok(codes.has('EDI204_MISSING_N1'));
});

test('EDI 214 catches invalid AT705 date and missing AT702 reason code', () => {
  const broken214 = readSample('sample_214.edi').replace('AT7*AF*NS***20261206*0910*CT~', 'AT7*AF****20260230*0910*CT~');
  const report = validateX12(broken214);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('EDI214_AT7_MISSING_REASON'));
  assert.ok(codes.has('EDI214_AT7_INVALID_DATE'));
});

test('EDI 990 rejects invalid B104 action code and missing L11 reference', () => {
  const payload = [
    'ISA*00*          *00*          *02*MIDWESTCARR    *ZZ*NORTHSTARSHP   *261205*0845*U*00401*000000992*0*P*:~',
    'GS*GF*MIDWESTCARR*NORTHSTARSHP*20261205*0845*99003*X*004010~',
    'ST*990*0001~',
    'B1*PRFL*SHP1*20261205*Z~',
    'SE*3*0001~',
    'GE*1*99003~',
    'IEA*1*000000992~',
  ].join('\n');
  const report = validateX12(payload);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('EDI990_INVALID_B104_ACTION'));
  assert.ok(codes.has('EDI990_MISSING_L11'));
});

test('EDI 210 catches L104 sum vs B307 and L305 charge reconciliation mismatch', () => {
  const broken210 = readSample('sample_210.edi').replace('189500**20261207', '199500**20261207');
  const report = validateX12(broken210);
  assert.equal(report.valid, false);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('EDI210_L1_B307_MISMATCH'));
  assert.ok(codes.has('EDI210_L305_B307_MISMATCH'));
  assert.equal(report.transactions[0].data.reconciliation.balanced, false);
});

test('EDI 997 catches AK9 count logic error when accepted > received', () => {
  const broken997 = readSample('sample_997.edi').replace('AK9*A*1*1*1~', 'AK9*A*1*1*2~');
  const report = validateX12(broken997);
  assert.equal(report.valid, false);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('EDI997_AK9_COUNT_LOGIC'));
  assert.ok(codes.has('EDI997_AK9_ACCEPTED_MISMATCH'));
});

test('EDI 322 catches missing Q5, N7, and R4/W2 segments', () => {
  const broken322 = [
    'ISA*00*          *00*          *ZZ*PACHARBORTRM   *02*MIDWESTCARR    *261205*1420*U*00401*000000323*0*P*:~',
    'GS*SO*PACHARBORTRM*MIDWESTCARR*20261205*1420*32202*X*004010~',
    'ST*322*0001~',
    'N1*TR*PACIFIC HARBOR CONTAINER TERMINAL~',
    'SE*3*0001~',
    'GE*1*32202~',
    'IEA*1*000000323~',
  ].join('\n');
  const report = validateX12(broken322);
  const codes = new Set(report.errors.map((e) => e.code));
  assert.ok(codes.has('EDI322_MISSING_Q5'));
  assert.ok(codes.has('EDI322_MISSING_N7'));
  assert.ok(codes.has('EDI322_MISSING_R4_OR_W2'));
});

test('detectDelimiters supports non-standard pipe element separator and caret component separator', () => {
  const custom = readSample('sample_997.edi').replaceAll('*', '|').replaceAll(':', '^');
  const delims = detectDelimiters(custom);
  assert.equal(delims.detected, true);
  assert.equal(delims.elementSeparator, '|');
  assert.equal(delims.subElementSeparator, '^');
  assert.equal(delims.segmentTerminator, '~');
  const parsed = parseX12(custom);
  assert.equal(parsed.valid, true);
});

test('Node CLI returns exit 0 on valid sample_204.edi and exit 1 on broken_204_se_mismatch.edi', () => {
  const validOut = execFileSync(process.execPath, [CLI, 'validate', path.join(SAMPLES, 'sample_204.edi'), '--json'], {
    encoding: 'utf8',
  });
  const validJson = JSON.parse(validOut);
  assert.equal(validJson.valid, true);

  let exitCode = 0;
  try {
    execFileSync(process.execPath, [CLI, 'validate', path.join(SAMPLES, 'broken_204_se_mismatch.edi')], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
  } catch (err) {
    exitCode = err.status;
  }
  assert.equal(exitCode, 1);
});
