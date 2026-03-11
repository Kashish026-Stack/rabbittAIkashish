const { parseCSV, parseXLSX, parseFile, MAX_ROWS } = require('../src/utils/fileParser');

const SAMPLE_CSV = `Date,Product_Category,Region,Units_Sold,Unit_Price,Revenue,Status
2026-01-05,Electronics,North,150,1200,180000,Shipped
2026-01-12,Home Appliances,South,45,450,20250,Shipped
2026-01-20,Electronics,East,80,1100,88000,Delivered`;

describe('fileParser', () => {
  describe('parseCSV', () => {
    it('should parse valid CSV buffer into array of objects', () => {
      const buffer = Buffer.from(SAMPLE_CSV);
      const data = parseCSV(buffer);
      expect(data).toHaveLength(3);
      expect(data[0]).toHaveProperty('Date', '2026-01-05');
      expect(data[0]).toHaveProperty('Revenue', '180000');
    });

    it('should handle empty CSV', () => {
      const buffer = Buffer.from('header1,header2\n');
      const data = parseCSV(buffer);
      expect(data).toHaveLength(0);
    });

    it('should cap rows at MAX_ROWS', () => {
      const header = 'col1,col2\n';
      const rows = Array(MAX_ROWS + 100).fill('a,b').join('\n');
      const buffer = Buffer.from(header + rows);
      const data = parseCSV(buffer);
      expect(data.length).toBeLessThanOrEqual(MAX_ROWS);
    });
  });

  describe('parseFile', () => {
    it('should auto-detect CSV by extension', () => {
      const buffer = Buffer.from(SAMPLE_CSV);
      const { data, rowCount } = parseFile(buffer, 'sales.csv');
      expect(rowCount).toBe(3);
      expect(data[0].Product_Category).toBe('Electronics');
    });

    it('should auto-detect XLSX by extension', () => {
      // XLSX parsing requires a valid workbook buffer — we test that it doesn't crash
      expect(() => parseFile(Buffer.from('invalid'), 'file.xlsx')).toThrow();
    });
  });
});
