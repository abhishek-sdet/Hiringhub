import * as XLSX from 'xlsx';
import * as fs from 'fs';

const filePath = 'c:\\Users\\abhishek.johri\\OneDrive - SDET TECH\\Documents\\Talent Acquisition Dashboard\\Hiring Pipeline 2026 (2).xlsx';

const fileBuffer = fs.readFileSync(filePath);
const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

console.log("Sheet Names:", workbook.SheetNames);

workbook.SheetNames.forEach(sheetName => {
  console.log(`\n--- Sheet: ${sheetName} ---`);
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  
  // Print first 5 rows to see headers
  console.log("First 5 rows (raw):");
  console.log(JSON.stringify(rows.slice(0, 5), null, 2));
  
  // Print as object to see column names
  console.log("\nFirst 3 rows as objects:");
  const objRows = XLSX.utils.sheet_to_json(sheet);
  console.log(JSON.stringify(objRows.slice(0, 3), null, 2));
  
  console.log(`\nTotal rows: ${rows.length}`);
});
