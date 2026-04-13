import * as XLSX from 'xlsx';
import * as fs from 'fs';

const filePath = 'c:\\Users\\abhishek.johri\\OneDrive - SDET TECH\\Documents\\Talent Acquisition Dashboard\\Hiring PIpeline _Data.xlsx';

try {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet);
  
  const statusCounts = {};
  const r1StatusCounts = {};
  const r2StatusCounts = {};
  const r3StatusCounts = {};
  
  data.forEach(row => {
    // Note: status might have trailing space
    const statusKey = Object.keys(row).find(k => k.trim().toLowerCase() === 'status');
    const r1Key = Object.keys(row).find(k => k.trim().toLowerCase() === 'r1 status');
    const r2Key = Object.keys(row).find(k => k.trim().toLowerCase() === 'r2 status');
    const r3Key = Object.keys(row).find(k => k.trim().toLowerCase() === 'r3 status');
    
    if (statusKey) statusCounts[row[statusKey]] = (statusCounts[row[statusKey]] || 0) + 1;
    if (r1Key) r1StatusCounts[row[r1Key]] = (r1StatusCounts[row[r1Key]] || 0) + 1;
    if (r2Key) r2StatusCounts[row[r2Key]] = (r2StatusCounts[row[r2Key]] || 0) + 1;
    if (r3Key) r3StatusCounts[row[r3Key]] = (r3StatusCounts[row[r3Key]] || 0) + 1;
  });
  
  console.log("Overall Status Counts:", statusCounts);
  console.log("R1 Status Counts:", r1StatusCounts);
  console.log("R2 Status Counts:", r2StatusCounts);
  console.log("R3 Status Counts:", r3StatusCounts);

} catch (error) {
  console.error("Error reading Excel:", error.message);
}
