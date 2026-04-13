import * as XLSX from 'xlsx';
import * as fs from 'fs';

const filePath = 'c:\\Users\\abhishek.johri\\OneDrive - SDET TECH\\Documents\\Talent Acquisition Dashboard\\Hiring PIpeline _Data.xlsx';

try {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  
  console.log("Sheet Names:", workbook.SheetNames);
  
  // Only check the first sheet as per dataService.js logic
  const sheetName = workbook.SheetNames[0];
  console.log(`\n--- Data for Sheet: ${sheetName} ---`);
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  
  // Print first 20 rows to see headers and some sample data
  console.log(JSON.stringify(data.slice(0, 20), null, 2));
} catch (error) {
  console.error("Error reading Excel:", error.message);
}
