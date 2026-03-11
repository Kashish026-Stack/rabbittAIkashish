const Papa = require('papaparse');
const XLSX = require('xlsx');
const path = require('path');

const MAX_ROWS = 500;

/**
 * Parse a CSV buffer into an array of row objects.
 * @param {Buffer} buffer
 * @returns {Array<Object>}
 */
function parseCSV(buffer) {
  const text = buffer.toString('utf-8');
  const { data, errors } = Papa.parse(text, { header: true, skipEmptyLines: true });
  if (errors.length > 0) {
    console.warn('[CSV WARN]', errors.slice(0, 3));
  }
  return data.slice(0, MAX_ROWS);
}

/**
 * Parse an XLSX/XLS buffer into an array of row objects.
 * @param {Buffer} buffer
 * @returns {Array<Object>}
 */
function parseXLSX(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });
  return data.slice(0, MAX_ROWS);
}

/**
 * Auto-detect and parse a file buffer based on extension.
 * @param {Buffer} buffer
 * @param {string} originalName
 * @returns {{ data: Array<Object>, rowCount: number }}
 */
function parseFile(buffer, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  let data;

  if (ext === '.csv') {
    data = parseCSV(buffer);
  } else {
    data = parseXLSX(buffer);
  }

  return { data, rowCount: data.length };
}

module.exports = { parseCSV, parseXLSX, parseFile, MAX_ROWS };
