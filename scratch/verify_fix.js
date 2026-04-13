import { processRecruitmentData } from '../src/services/dataService.js';
import * as XLSX from 'xlsx';
import * as fs from 'fs';

const filePath = './Sample_Test_Data.xlsx';

try {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  
  // Find header index
  const allRows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  let headerIndex = 0;
  // Simplified header finding for test
  for (let i = 0; i < 10; i++) {
    if (allRows[i] && allRows[i].includes('Candidate Name')) {
      headerIndex = i;
      break;
    }
  }
  
  const cleanedRows = XLSX.utils.sheet_to_json(sheet, { range: headerIndex });
  const results = processRecruitmentData(cleanedRows);
  
  console.log("Raw First Row (Cleaned):");
  console.log(JSON.stringify(cleanedRows[0], null, 2));
  
  console.log("\nRaw First Row (Normalized):");
  console.log(JSON.stringify(results.rawData[0], null, 2));

  console.log("\nGlobal KPIs:");
  console.log(JSON.stringify(results.globalKPIs, null, 2));
  
  // Check some specific candidates
  const sampleCandidates = results.rawData.slice(0, 10).map(c => ({
    name: c.candidateName,
    originalStatus: c.currentStatus,
    derivedStage: c.derivedStage,
    age: c.applicationDate ? Math.ceil(Math.abs(new Date() - new Date(c.applicationDate)) / (1000 * 60 * 60 * 24)) : '--'
  }));
  
  console.log("\nSample Candidates Analysis:");
  console.table(sampleCandidates);

  // Verify rejections count
  const rejectedCount = results.rawData.filter(c => c.derivedStage === 'Rejected').length;
  console.log(`\nTotal Candidates: ${results.rawData.length}`);
  console.log(`Rejected Candidates: ${rejectedCount}`);
  console.log(`Joined Candidates: ${results.globalKPIs.totalJoins}`);

} catch (error) {
  console.error("Verification Error:", error.stack);
}
