import * as XLSX from 'xlsx';
import _ from 'lodash';
const { trim, lowerCase, filter, groupBy, map, size, filter: lodashFilter, uniqBy } = _;

/**
 * Normalizes column names and trims values.
 * Handles variations like "Candidate Name", "Candidate name", "NAME", etc.
 */
const HEADERS_MAP = {
  candidateName: ['candidate name', 'name', 'candidate_name', 'full name', 'candidate fullname', 'candidate_id'],
  positionName: ['position', 'position name', 'role', 'job title', 'position_name', 'requirement', 'job'],
  source: ['source', 'channel', 'platform', 'sourcing channel', 'referral', 'portal'],
  joiningDate: ['joining date', 'date of joining', 'doj', 'joining_date', 'joined date', 'hired date', 'date of hire'],
  offeredDate: ['offered date', 'offer date', 'offered_date', 'date of offer', 'offer extended', 'offered on'],
  applicationDate: ['date', 'applied date', 'application date', 'applied on'],
  r1Status: ['r1 status', 'r1', 'round 1 status', 'screening status', 'pre-screen', 'l1 status', 'l1', 'first round'],
  r2Status: ['r2 status', 'r2', 'round 2 status', 'technical round', 'interview status', 'l2 status', 'l2', 'second round'],
  r3Status: ['r3 status', 'r3', 'round 3 status', 'final round', 'hr round', 'third round', 'l3 status'],
  currentStatus: ['status', 'current status', 'stage', 'current stage', 'outcome'],
  experience: ['experience', 'exp', 'total exp', 'years of experience'],
  company: ['current company', 'company', 'organization', 'current employer', 'current company name'],
  designation: ['designation', 'role', 'current role', 'title'],
  noticePeriod: ['notice period', 'np', 'notice', 'availability', 'joining time'],
  location: ['location', 'city', 'current location'],
  hiringManager: ['hiring manager', 'hm', 'manager', 'reporting manager'],
  recruiter: ['recruiter', 'recruiter name', 'source owner', 'owner'],
};

const getNormalizedKey = (key) => {
  const cleanKey = trim(key).toLowerCase();
  const searchKey = cleanKey.replace(/[^a-z0-9]/g, '');
  
  // Blacklist for candidateName: If it looks like a recruiter/owner, skip it
  const blacklist = ['owner', 'recruiter', 'manager', 'assigned', 'by', 'created'];
  
  // High priority specific matches
  const specificMatches = {
    candidateName: ['candidatename', 'fullname', 'candidatefullname'],
    positionName: ['positionname', 'jobtitle', 'requirementname'],
    noticePeriod: ['noticeperiod', 'np'],
    hiringManager: ['hiringmanager', 'hm'],
    currentStatus: ['status', 'stage'],
    company: ['currentcompanyname', 'currentcompany', 'companyname'],
  };

  for (const [standardKey, variations] of Object.entries(specificMatches)) {
    if (variations.some(v => searchKey === v || searchKey.includes(v))) {
        // Double check blacklist for candidateName
        if (standardKey === 'candidateName' && blacklist.some(b => cleanKey.includes(b))) continue;
        return standardKey;
    }
  }

  // Exact match first
  for (const [standardKey, variations] of Object.entries(HEADERS_MAP)) {
    const normalizedVariations = variations.map(v => v.toLowerCase().replace(/[^a-z0-9]/g, ''));
    if (normalizedVariations.some(v => searchKey === v)) {
        if (standardKey === 'candidateName' && blacklist.some(b => cleanKey.includes(b))) continue;
        return standardKey;
    }
  }

  // General fuzzy matching
  for (const [standardKey, variations] of Object.entries(HEADERS_MAP)) {
    const normalizedVariations = variations.map(v => v.toLowerCase().replace(/[^a-z0-9]/g, ''));
    if (normalizedVariations.some(v => searchKey.includes(v) || v.includes(searchKey))) {
        // Double check blacklist for candidateName
        if (standardKey === 'candidateName' && blacklist.some(b => cleanKey.includes(b))) continue;
        return standardKey;
    }
  }
  return searchKey;
};

const parseExcelDate = (val) => {
  if (!val) return null;
  if (val instanceof Date) return val;
  if (typeof val === 'number') {
    // Excel dates are number of days since Dec 30, 1899
    return new Date((val - 25569) * 86400 * 1000);
  }
  const date = new Date(val);
  return isNaN(date.getTime()) ? null : date;
};

export const normalizeData = (data) => {
  return data.map(row => {
    const normalizedRow = {};
    const candidates = {}; // Map score of matches
    
    for (const key in row) {
      if (key.startsWith('__EMPTY')) continue;
      const normalizedKey = getNormalizedKey(key);
      
      // If multiple columns match, prioritize the most specific one
      // e.g. "Candidate Name" is better than "Name"
      const currentVal = row[key];
      if (!normalizedRow[normalizedKey] || key.toLowerCase().includes('candidate') || key.toLowerCase().includes('full')) {
        normalizedRow[normalizedKey] = currentVal;
      }
    }
    return normalizedRow;
  });
};

export const isRejected = (val) => {
  if (val === 0 || val === '0' || val === false || val === 'false') return true;
  if (!val) return false;
  const s = String(val).toLowerCase();
  const negativeKeywords = [
    'reject', 'rej', 'rj', 'dropped', 'no show', 'no-show', 
    'backout', 'back out', 'declined', 'not interested', 
    'fail', 'drop', 'cancelled', 'rej ', 'hold'
  ];
  // Check if any negative keyword is present as a standalone word or at the end
  return negativeKeywords.some(n => s.includes(n));
};

export const hasActivity = (val) => {
  if (val === 0 || val === '0' || val === false || val === 'false') return false;
  if (!val) return false;
  const s = String(val).toLowerCase();
  return s.length > 0 && !['na', 'n/a', '-', '.', 'pending', 'waiting'].includes(s);
};

/**
 * Derives the pipeline stage for a candidate based on the provided logic.
 */
export const deriveStage = (candidate) => {
  const status = String(candidate.currentStatus || '').toLowerCase();
  const r1 = String(candidate.r1Status || '').toLowerCase();
  const r2 = String(candidate.r2Status || '').toLowerCase();
  const r3 = String(candidate.r3Status || '').toLowerCase();
  
  // 0. Rejected (Highest Global Priority)
  if (isRejected(status) || isRejected(r1) || isRejected(r2) || isRejected(r3)) {
    return 'Rejected';
  }

  // 1. Joined
  if (candidate.joiningDate || status.includes('join') || status.includes('hired') || status.includes('onboard') || status === 'join') return 'Joined';
  
  // 2. Offered
  if (candidate.offeredDate || status.includes('offer') || status.includes('loi') || status.includes('documentation')) return 'Offered';
  
  // 3. Interview (R2, R3, R4 activity)
  if (
    hasActivity(candidate.r3Status) || 
    hasActivity(candidate.r2Status) || 
    status.includes('r2') || 
    status.includes('r3') || 
    status.includes('r4') || 
    status.includes('interview') || 
    status.includes('technical') ||
    status.includes('tbs') ||
    status.includes('final r')
  ) {
    return 'Interview';
  }
  
  // 4. Screened (R1 activity)
  if (
    hasActivity(candidate.r1Status) || 
    status.includes('screen') || 
    status.includes('l1') || 
    status.includes('shortlist') || 
    status.includes('r1') ||
    status.includes('reviewer')
  ) {
    return 'Screened';
  }
  
  return 'Applied';
};

/**
 * Aggregates already processed data (with stages) by Position and calculates metrics.
 */
export const aggregateRecruitmentData = (dataWithStages) => {
  const groupedByPosition = groupBy(dataWithStages, 'positionName');

  const positions = map(groupedByPosition, (candidates, name) => {
    const stages = {
      applied: candidates.length,
      screened: candidates.filter(c => ['Screened', 'Interview', 'Offered', 'Joined'].includes(c.derivedStage)).length,
      interview: candidates.filter(c => ['Interview', 'Offered', 'Joined'].includes(c.derivedStage)).length,
      offered: candidates.filter(c => ['Offered', 'Joined'].includes(c.derivedStage)).length,
      joined: candidates.filter(c => c.derivedStage === 'Joined').length,
    };

    const sourceSplit = groupBy(candidates, (c) => {
      const s = String(c.source || '').toLowerCase();
      if (s.includes('linkedin')) return 'LinkedIn';
      if (s.includes('naukri')) return 'Naukri';
      if (s.includes('refrence') || s.includes('reference') || s.includes('referral')) return 'Reference';
      if (s.includes('footfall') || s.includes('recruiter') || s.includes('walk-in')) return 'Footfall/Recruiter';
      return 'Others';
    });

    const sourceCounts = {
      LinkedIn: sourceSplit['LinkedIn']?.length || 0,
      Naukri: sourceSplit['Naukri']?.length || 0,
      Reference: sourceSplit['Reference']?.length || 0,
      Recruiter: sourceSplit['Footfall/Recruiter']?.length || 0,
      Others: sourceSplit['Others']?.length || 0,
    };

    // Calculate position-specific status distribution
    const statusCounts = {};
    candidates.forEach(c => {
      const status = trim(c.currentStatus || 'Applied');
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const statusDistribution = Object.entries(statusCounts)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    // Advanced Insights
    const interviewToOfferRate = stages.interview > 0 ? (stages.offered / stages.interview) * 100 : 0;
    const overallConversion = stages.applied > 0 ? (stages.joined / stages.applied) * 100 : 0;
    const offerAcceptanceRate = stages.offered > 0 ? (stages.joined / stages.offered) * 100 : 0;

    const bottlenecks = {
      r1: candidates.filter(c => c.derivedStage === 'Screened').length,
      r2: candidates.filter(c => c.derivedStage === 'Interview' && !c.r3Status).length,
    };

    const status = stages.joined > 0 ? 'active' : (stages.offered > 0 ? 'offered' : 'sourcing');

    return {
      id: name,
      name,
      candidates: candidates.length,
      stages,
      sourceCounts,
      insights: {
        interviewToOfferRate: Math.round(interviewToOfferRate),
        overallConversion: Math.round(overallConversion),
        offerAcceptanceRate: Math.round(offerAcceptanceRate),
        bottlenecks,
      },
      status,
      lastUpdated: new Date().toLocaleDateString(),
      candidatesList: candidates,
      statusDistribution,
    };
  });

  // Global KPIs & Status Distribution
  const globalStatusCounts = dataWithStages.reduce((acc, c) => {
    const status = trim(c.currentStatus || 'Applied');
    if (status) {
      acc[status] = (acc[status] || 0) + 1;
    }
    return acc;
  }, {});

  const interviewCandidates = dataWithStages.filter(c => c.derivedStage === 'Interview');
  const offeredCandidates = dataWithStages.filter(c => ['Offered', 'Joined'].includes(c.derivedStage));
  const joinedCandidates = dataWithStages.filter(c => c.derivedStage === 'Joined');

  const globalKPIs = {
    totalPositions: positions.length,
    totalCandidates: dataWithStages.length,
    interviewsInProgress: interviewCandidates.length,
    interviewList: interviewCandidates.map(c => c.candidateName),
    offersExtended: offeredCandidates.length,
    offerList: offeredCandidates.map(c => c.candidateName),
    totalJoins: joinedCandidates.length,
    joinList: joinedCandidates.map(c => c.candidateName),
    statusDistribution: globalStatusCounts,
  };

  return { positions, globalKPIs, rawData: dataWithStages };
};

/**
 * Normalizes rows and derives stages, then aggregates.
 */
export const processRecruitmentData = (rows) => {
  const normalized = normalizeData(rows);
  const dataWithStages = normalized.map(row => {
    // Defensive cleaning: trim all string values
    const cleanRow = {};
    for (const key in row) {
      const val = row[key];
      cleanRow[key] = typeof val === 'string' ? trim(val) : val;
    }
    
    return {
      ...cleanRow,
      derivedStage: deriveStage(cleanRow),
      candidateName: cleanRow.candidateName || 'Unknown Candidate',
      positionName: cleanRow.positionName || 'Unknown Position',
      source: cleanRow.source || 'Other',
      applicationDate: parseExcelDate(cleanRow.applicationDate),
      joiningDate: parseExcelDate(cleanRow.joiningDate),
      offeredDate: parseExcelDate(cleanRow.offeredDate),
    };
  });

  return aggregateRecruitmentData(dataWithStages);
};

/**
 * Handles the Excel file upload and parsing with smart header detection.
 */
export const parseExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        // Find the most likely sheet and header row across all sheets
        let bestSheetName = workbook.SheetNames[0];
        let bestHeaderIndex = 0;
        let maxMatches = 0;

        for (const sName of workbook.SheetNames) {
          const s = workbook.Sheets[sName];
          const allRows = XLSX.utils.sheet_to_json(s, { header: 1 });
          
          for (let i = 0; i < Math.min(allRows.length, 10); i++) {
            const row = allRows[i];
            if (!row || !Array.isArray(row)) continue;
            
            let matches = 0;
            row.forEach(cell => {
              if (typeof cell !== 'string') return;
              const normalized = getNormalizedKey(cell);
              if (Object.keys(HEADERS_MAP).includes(normalized)) matches++;
            });
            
            if (matches > maxMatches) {
              maxMatches = matches;
              bestHeaderIndex = i;
              bestSheetName = sName;
            }
          }
        }

        const targetSheet = workbook.Sheets[bestSheetName];
        
        // Re-read the winning sheet starting from the detected header row
        const cleanedRows = XLSX.utils.sheet_to_json(targetSheet, { range: bestHeaderIndex });
        resolve({
          processed: processRecruitmentData(cleanedRows),
          fileName: file.name,
          timestamp: new Date().toLocaleString()
        });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};
