import * as XLSX from 'xlsx';
import * as fs from 'fs';

const filePath = 'c:\\Users\\abhishek.johri\\OneDrive - SDET TECH\\Documents\\Talent Acquisition Dashboard\\AJ - Sheet.xlsx';

try {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  
  console.log("Sheet Names:", workbook.SheetNames);
  
  workbook.SheetNames.forEach(sheetName => {
    console.log(`\n--- Data for Sheet: ${sheetName} ---`);
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    
    // Print first 5 rows to see headers and sampling
    console.log(JSON.stringify(data.slice(0, 10), null, 2));
  });
} catch (error) {
  console.error("Error reading Excel:", error.message);
}
