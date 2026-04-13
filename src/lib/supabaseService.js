import { supabase } from './supabase';
import { processRecruitmentData, aggregateRecruitmentData } from '../services/dataService';

/**
 * Transforms JSON payload array from camelCase to snake_case for DB insertion
 */
const toSnakeCase = (arr) => arr.map(item => ({
  candidate_name: item.candidateName,
  position_name: item.positionName,
  source: item.source,
  current_status: item.currentStatus || item.status,
  r1_status: item.r1Status,
  r2_status: item.r2Status,
  r3_status: item.r3Status,
  experience: item.experience,
  company: item.company,
  designation: item.designation,
  notice_period: item.noticePeriod,
  location: item.location,
  hiring_manager: item.hiringManager,
  recruiter: item.recruiter,
  derived_stage: item.derivedStage,
  application_date: item.applicationDate ? new Date(item.applicationDate).toISOString() : null,
  joining_date: item.joiningDate ? new Date(item.joiningDate).toISOString() : null,
  offered_date: item.offeredDate ? new Date(item.offeredDate).toISOString() : null,
}));

/**
 * Transforms JSON payload array from Postgres snake_case back to camelCase
 */
const toCamelCase = (arr) => arr.map(item => ({
  candidateName: item.candidate_name,
  positionName: item.position_name,
  source: item.source,
  currentStatus: item.current_status,
  r1Status: item.r1_status,
  r2Status: item.r2_status,
  r3Status: item.r3_status,
  experience: item.experience,
  company: item.company,
  designation: item.designation,
  noticePeriod: item.notice_period,
  location: item.location,
  hiringManager: item.hiring_manager,
  recruiter: item.recruiter,
  derivedStage: item.derived_stage,
  applicationDate: item.application_date ? new Date(item.application_date) : null,
  joiningDate: item.joining_date ? new Date(item.joining_date) : null,
  offeredDate: item.offered_date ? new Date(item.offered_date) : null,
}));

export const syncCandidatesToCloud = async (rawData) => {
  try {
    const payload = toSnakeCase(rawData);
    
    // We clear old table to mirror the latest master upload (simplest dashboard sync approach)
    // Note: If you want incremental updates, we would use upsert based on a unique ID.
    const { error: deleteError } = await supabase.from('candidates').delete().gte('id', '00000000-0000-0000-0000-000000000000');
    
    if (deleteError) {
        console.warn("Could not wipe old data - table might not exist yet.");
    }

    // Insert new batch. Supabase limits bulk inserts. Chunking by 1000.
    const chunkSize = 1000;
    for (let i = 0; i < payload.length; i += chunkSize) {
      const chunk = payload.slice(i, i + chunkSize);
      const { error } = await supabase.from('candidates').insert(chunk);
      if (error) throw error;
    }
    
    return true;
  } catch (error) {
    console.error('Supabase Sync Error:', error);
    return false;
  }
};

export const fetchCandidatesFromCloud = async () => {
    try {
        const { data, error } = await supabase.from('candidates').select('*');
        if (error) throw error;
        
        if (!data || data.length === 0) return null;
        
        const camelData = toCamelCase(data);
        return aggregateRecruitmentData(camelData);
    } catch(err) {
        console.error("Failed fetching candidates: ", err);
        return null;
    }
};
