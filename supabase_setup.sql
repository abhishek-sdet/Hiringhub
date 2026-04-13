-- SUPABASE SETUP SCRIPT FOR HIRING DASHBOARD

-- Create the Candidates table
CREATE TABLE candidates (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  candidate_name text NOT NULL,
  position_name text NOT NULL,
  source text,
  current_status text,
  r1_status text,
  r2_status text,
  r3_status text,
  experience text,
  company text,
  designation text,
  notice_period text,
  location text,
  hiring_manager text,
  recruiter text,
  derived_stage text,
  application_date timestamp with time zone,
  joining_date timestamp with time zone,
  offered_date timestamp with time zone,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Creating an index on position_name and current_status for faster dashboard aggregations
CREATE INDEX idx_candidates_position ON candidates(position_name);
CREATE INDEX idx_candidates_status ON candidates(current_status);
CREATE INDEX idx_candidates_stage ON candidates(derived_stage);

-- Optional: Create a function and trigger to auto-update 'updated_at'
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_candidates_updated_at
    BEFORE UPDATE ON candidates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
