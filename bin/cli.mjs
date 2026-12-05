#!/usr/bin/env node
/**
 * CLI for x12-freight-edi-validator (Zero-Dependency Node.js)
 * Authored by Strong Tower Consulting, LLC (https://strongtoweronline.com/)
 */

import fs from 'node:fs';
import { parseX12, validateX12 } from '../src/edi_validator.mjs';

const VERSION = '1.0.0';

function printHelp() {
  console.log(`x12-edi-validate v${VERSION} — ANSI ASC X12 Freight EDI Validator (204/990/214/210/997/322)
By Strong Tower Consulting, LLC (https://strongtoweronline.com/)

Usage:
  x12-edi-validate [validate|parse] <file|-> [--json] [--strict]
  x12-edi-validate --help | --version

Options:
  --json     Output machine-readable JSON
  --strict   Treat warnings as validation failures (exit code 1)
  -h, --help Show this help message
  -v, --version Show version

Exit Codes:
  0  Valid X12 payload
  1  Validation errors detected (or warnings in --strict mode)
  2  CLI usage or file read error`);
}

function readInput(target) {
  if (target === '-') {
    return fs.readFileSync(0, 'utf8');
  }
  return fs.readFileSync(target, 'utf8');
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    printHelp();
    process.exit(args.length === 0 ? 2 : 0);
  }
  if (args.includes('-v') || args.includes('--version')) {
    console.log(VERSION);
    process.exit(0);
  }

  let command = 'validate';
  let asJson = false;
  let strict = false;
  const positional = [];

  for (const arg of args) {
    if (arg === '--json') asJson = true;
    else if (arg === '--strict') strict = true;
    else positional.push(arg);
  }

  if (positional[0] === 'validate' || positional[0] === 'parse') {
    command = positional.shift();
  }

  const target = positional[0];
  if (!target) {
    console.error('Error: missing EDI input file path (or "-" for stdin).');
    process.exit(2);
  }

  let raw;
  try {
    raw = readInput(target);
  } catch (err) {
    console.error(`Error reading "${target}": ${err.message}`);
    process.exit(2);
  }

  if (command === 'parse') {
    const parsed = parseX12(raw);
    console.log(JSON.stringify(parsed, null, 2));
    process.exit(parsed.valid ? 0 : 1);
  }

  const report = validateX12(raw, { strict });
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.valid ? 0 : 1);
  }

  const statusLabel = report.valid ? 'VALID' : 'INVALID';
  console.log(`[${statusLabel}] ${target} — ${report.segmentCount} segments, ${report.transactionCount} transaction(s), ${report.errorCount} error(s), ${report.warningCount} warning(s)`);
  for (const tx of report.transactions) {
    console.log(`  • X12 ${tx.transactionSet} (${tx.transactionName}) | ST02=${tx.controlNumber} | SE01=${tx.declaredSegmentCount ?? '?'} (actual ${tx.actualSegmentCount})`);
  }
  for (const err of report.errors) {
    const loc = err.segmentIndex ? ` [seg #${err.segmentIndex} ${err.segmentId || ''}]` : '';
    console.log(`  [ERROR] ${err.code}${loc}: ${err.message}`);
  }
  for (const warn of report.warnings) {
    const loc = warn.segmentIndex ? ` [seg #${warn.segmentIndex} ${warn.segmentId || ''}]` : '';
    console.log(`  [WARN]  ${warn.code}${loc}: ${warn.message}`);
  }

  process.exit(report.valid ? 0 : 1);
}

main();
