import { processRecruitmentData, aggregateRecruitmentData } from '../src/services/dataService.js';
import * as XLSX from 'xlsx';
import * as fs from 'fs';

const filePath = './Sample_Test_Data.xlsx';

try {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  
  const allRows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  let headerIndex = 0;
  for (let i = 0; i < 10; i++) {
    if (allRows[i] && allRows[i].includes('Candidate Name')) {
      headerIndex = i;
      break;
    }
  }
  
  const cleanedRows = XLSX.utils.sheet_to_json(sheet, { range: headerIndex });
  const fullData = processRecruitmentData(cleanedRows);
  
  console.log(`Initial total candidates: ${fullData.globalKPIs.totalCandidates}`);
  
  // Simulate search for "Nishant"
  const query = "Doe".toLowerCase();
  const filteredRows = fullData.rawData.filter(c => 
    c.candidateName.toLowerCase().includes(query) ||
    c.positionName.toLowerCase().includes(query)
  );
  
  const filteredData = aggregateRecruitmentData(filteredRows);
  
  console.log(`Filtered candidates count for "Doe": ${filteredData.globalKPIs.totalCandidates}`);
  console.log(`Filtered positions count: ${filteredData.positions.length}`);
  
  if (filteredData.globalKPIs.totalCandidates === 1 && filteredData.rawData[0].candidateName === 'John Doe') {
    console.log("Verification SUCCESS: Global search filtering logic is correct.");
  } else {
    console.log("Verification FAILED: Search count mismatch.");
    console.log(`Found: ${filteredData.rawData[0]?.candidateName}`);
  }

} catch (error) {
  console.error("Verification Error:", error.stack);
}
