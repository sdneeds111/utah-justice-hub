-- Add Still Good Law functionality to case_law table
ALTER TABLE case_law ADD COLUMN IF NOT EXISTS still_good_law VARCHAR(20) DEFAULT 'good';
ALTER TABLE case_law ADD COLUMN IF NOT EXISTS status_explanation TEXT;
ALTER TABLE case_law ADD COLUMN IF NOT EXISTS last_status_check TIMESTAMP DEFAULT NOW();
ALTER TABLE case_law ADD COLUMN IF NOT EXISTS treatment_status VARCHAR(20) DEFAULT 'positive';

-- Create case_citations table to track how cases cite each other
CREATE TABLE IF NOT EXISTS case_citations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citing_case_id UUID REFERENCES case_law(id) ON DELETE CASCADE,
  cited_case_id UUID REFERENCES case_law(id) ON DELETE CASCADE,
  treatment VARCHAR(20) NOT NULL, -- 'followed', 'questioned', 'distinguished', 'overturned', 'applied'
  page_reference VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_case_law_still_good_law ON case_law(still_good_law);
CREATE INDEX IF NOT EXISTS idx_case_law_treatment_status ON case_law(treatment_status);
CREATE INDEX IF NOT EXISTS idx_case_citations_citing ON case_citations(citing_case_id);
CREATE INDEX IF NOT EXISTS idx_case_citations_cited ON case_citations(cited_case_id);

-- Create RPC function to get case treatment status
CREATE OR REPLACE FUNCTION get_case_treatment(case_id UUID)
RETURNS TABLE (
  id UUID,
  title TEXT,
  citation TEXT,
  still_good_law VARCHAR(20),
  treatment_status VARCHAR(20),
  status_explanation TEXT,
  negative_treatments BIGINT,
  positive_treatments BIGINT
) 
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    cl.id,
    cl.title,
    cl.citation,
    cl.still_good_law,
    cl.treatment_status,
    cl.status_explanation,
    COALESCE(neg.count, 0) as negative_treatments,
    COALESCE(pos.count, 0) as positive_treatments
  FROM case_law cl
  LEFT JOIN (
    SELECT cited_case_id, COUNT(*) as count
    FROM case_citations 
    WHERE treatment IN ('overturned', 'questioned', 'criticized')
    GROUP BY cited_case_id
  ) neg ON cl.id = neg.cited_case_id
  LEFT JOIN (
    SELECT cited_case_id, COUNT(*) as count
    FROM case_citations 
    WHERE treatment IN ('followed', 'applied', 'approved')
    GROUP BY cited_case_id
  ) pos ON cl.id = pos.cited_case_id
  WHERE cl.id = case_id;
END;
$$;

-- Update existing cases with treatment status based on still_good_law
UPDATE case_law SET 
  treatment_status = CASE 
    WHEN still_good_law = 'overturned' THEN 'negative'
    WHEN still_good_law = 'questioned' THEN 'caution'
    WHEN still_good_law = 'limited' THEN 'caution'
    ELSE 'positive'
  END
WHERE treatment_status IS NULL OR treatment_status = 'positive';

-- Add some sample cases with different legal statuses
INSERT INTO case_law (id, title, citation, court, date_decided, summary, full_text, legal_area, keywords, still_good_law, treatment_status, status_explanation, last_status_check) VALUES
(
  '550e8400-e29b-41d4-a716-446655440001',
  'State v. Johnson (Overturned)',
  '2018 UT 45',
  'Utah Supreme Court',
  '2018-06-15',
  'This case established a precedent that was later overturned by State v. Williams.',
  'Full text of the overturned case discussing search and seizure procedures...',
  'Criminal Law',
  ARRAY['criminal procedure', 'evidence', 'search and seizure'],
  'overturned',
  'negative',
  'This case was overturned by State v. Williams (2020 UT 67). The court found that the original reasoning was flawed and established new precedent.',
  NOW()
),
(
  '550e8400-e29b-41d4-a716-446655440002',
  'Smith v. County (Questioned)',
  '2019 UT App 123',
  'Utah Court of Appeals',
  '2019-03-22',
  'This case''s holding has been questioned by subsequent decisions.',
  'Full text of the questioned case regarding civil rights and government liability...',
  'Civil Rights',
  ARRAY['civil rights', 'government liability', 'due process'],
  'questioned',
  'caution',
  'The reasoning in this case has been questioned by recent decisions in Jones v. State (2021 UT 34) and Brown v. City (2022 UT App 89). While not overturned, its precedential value is uncertain.',
  NOW()
),
(
  '550e8400-e29b-41d4-a716-446655440003',
  'Davis v. Insurance Co. (Limited)',
  '2017 UT App 78',
  'Utah Court of Appeals',
  '2017-11-08',
  'This case has limited application due to statutory changes.',
  'Full text of the limited case regarding insurance bad faith claims...',
  'Insurance Law',
  ARRAY['insurance', 'bad faith', 'damages'],
  'limited',
  'caution',
  'This case has limited precedential value due to statutory changes enacted in 2020. The Utah Insurance Code amendments have superseded much of this decision.',
  NOW()
),
(
  '550e8400-e29b-41d4-a716-446655440004',
  'Williams v. State (Good Law)',
  '2020 UT 67',
  'Utah Supreme Court',
  '2020-09-12',
  'This case overturned State v. Johnson and established new precedent for search procedures.',
  'Full text of the good law case that overturned Johnson...',
  'Criminal Law',
  ARRAY['criminal procedure', 'search warrant', 'constitutional law'],
  'good',
  'positive',
  'This case remains good law and has been consistently followed by subsequent courts.',
  NOW()
);

-- Insert sample case citations showing treatment relationships
INSERT INTO case_citations (citing_case_id, cited_case_id, treatment, page_reference) VALUES
('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440001', 'overturned', 'pp. 15-18'),
('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'questioned', 'pp. 8-12');
