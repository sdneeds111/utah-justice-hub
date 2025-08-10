-- Enhanced legal database schema for comprehensive RAG search
-- This adds tables for statutes, regulations, and federal law while keeping existing structure

-- Create statutes table for Utah Code
CREATE TABLE IF NOT EXISTS public.statutes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    section TEXT NOT NULL,
    subsection TEXT,
    content TEXT NOT NULL,
    citation TEXT NOT NULL,
    effective_date DATE,
    last_amended DATE,
    category TEXT,
    keywords TEXT[],
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', title), 'A') ||
        setweight(to_tsvector('english', section), 'B') ||
        setweight(to_tsvector('english', content), 'C') ||
        setweight(to_tsvector('english', array_to_string(keywords, ' ')), 'D')
    ) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create federal law table for federal statutes and regulations
CREATE TABLE IF NOT EXISTS public.federal_law (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    section TEXT NOT NULL,
    subsection TEXT,
    content TEXT NOT NULL,
    citation TEXT NOT NULL, -- e.g., "42 U.S.C. § 402" or "20 C.F.R. § 404.330"
    law_type TEXT NOT NULL CHECK (law_type IN ('USC', 'CFR', 'PUBLIC_LAW')),
    effective_date DATE,
    category TEXT,
    keywords TEXT[],
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', title), 'A') ||
        setweight(to_tsvector('english', section), 'B') ||
        setweight(to_tsvector('english', content), 'C') ||
        setweight(to_tsvector('english', array_to_string(keywords, ' ')), 'D')
    ) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create regulations table for Utah administrative rules
CREATE TABLE IF NOT EXISTS public.regulations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    rule_number TEXT NOT NULL,
    section TEXT,
    content TEXT NOT NULL,
    citation TEXT NOT NULL,
    agency TEXT NOT NULL,
    effective_date DATE,
    category TEXT,
    keywords TEXT[],
    search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', title), 'A') ||
        setweight(to_tsvector('english', rule_number), 'B') ||
        setweight(to_tsvector('english', content), 'C') ||
        setweight(to_tsvector('english', array_to_string(keywords, ' ')), 'D')
    ) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better search performance
CREATE INDEX IF NOT EXISTS idx_statutes_search_vector ON public.statutes USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_statutes_category ON public.statutes(category);
CREATE INDEX IF NOT EXISTS idx_statutes_citation ON public.statutes(citation);

CREATE INDEX IF NOT EXISTS idx_federal_law_search_vector ON public.federal_law USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_federal_law_type ON public.federal_law(law_type);
CREATE INDEX IF NOT EXISTS idx_federal_law_category ON public.federal_law(category);

CREATE INDEX IF NOT EXISTS idx_regulations_search_vector ON public.regulations USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_regulations_agency ON public.regulations(agency);
CREATE INDEX IF NOT EXISTS idx_regulations_category ON public.regulations(category);

-- Enhanced search function that searches across all legal sources
CREATE OR REPLACE FUNCTION search_all_legal_sources(
    search_query TEXT,
    limit_count INTEGER DEFAULT 10
)
RETURNS TABLE (
    source_type TEXT,
    id UUID,
    title TEXT,
    citation TEXT,
    content TEXT,
    relevance_score REAL,
    category TEXT,
    additional_info JSONB
) 
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    WITH combined_results AS (
        -- Search statutes
        SELECT 
            'statute'::TEXT as source_type,
            s.id,
            s.title,
            s.citation,
            s.content,
            ts_rank(s.search_vector, plainto_tsquery('english', search_query)) as relevance_score,
            s.category,
            jsonb_build_object(
                'section', s.section,
                'subsection', s.subsection,
                'effective_date', s.effective_date,
                'last_amended', s.last_amended
            ) as additional_info
        FROM public.statutes s
        WHERE s.search_vector @@ plainto_tsquery('english', search_query)
        
        UNION ALL
        
        -- Search federal law
        SELECT 
            'federal_law'::TEXT as source_type,
            f.id,
            f.title,
            f.citation,
            f.content,
            ts_rank(f.search_vector, plainto_tsquery('english', search_query)) as relevance_score,
            f.category,
            jsonb_build_object(
                'law_type', f.law_type,
                'section', f.section,
                'subsection', f.subsection,
                'effective_date', f.effective_date
            ) as additional_info
        FROM public.federal_law f
        WHERE f.search_vector @@ plainto_tsquery('english', search_query)
        
        UNION ALL
        
        -- Search regulations
        SELECT 
            'regulation'::TEXT as source_type,
            r.id,
            r.title,
            r.citation,
            r.content,
            ts_rank(r.search_vector, plainto_tsquery('english', search_query)) as relevance_score,
            r.category,
            jsonb_build_object(
                'rule_number', r.rule_number,
                'section', r.section,
                'agency', r.agency,
                'effective_date', r.effective_date
            ) as additional_info
        FROM public.regulations r
        WHERE r.search_vector @@ plainto_tsquery('english', search_query)
        
        UNION ALL
        
        -- Search existing case law
        SELECT 
            'case_law'::TEXT as source_type,
            c.id,
            c.case_name as title,
            c.citation,
            c.summary as content,
            ts_rank(c.search_vector, plainto_tsquery('english', search_query)) as relevance_score,
            c.legal_area as category,
            jsonb_build_object(
                'court', c.court,
                'date_decided', c.date_decided,
                'treatment_status', c.treatment_status,
                'key_holdings', c.key_holdings
            ) as additional_info
        FROM public.case_law c
        WHERE c.search_vector @@ plainto_tsquery('english', search_query)
    )
    SELECT 
        cr.source_type,
        cr.id,
        cr.title,
        cr.citation,
        cr.content,
        cr.relevance_score,
        cr.category,
        cr.additional_info
    FROM combined_results cr
    ORDER BY cr.relevance_score DESC
    LIMIT limit_count;
END;
$$;

-- Insert sample Social Security federal law data
INSERT INTO public.federal_law (title, section, content, citation, law_type, category, keywords) VALUES
(
    'Old-Age, Survivors, and Disability Insurance Benefits - Wife''s Insurance Benefits',
    '402(b)',
    'Every wife (as defined in section 416(b) of this title) of an individual entitled to old-age or disability insurance benefits, if such wife has filed application therefor, has attained age 62, and is not entitled to old-age insurance benefits under subsection (a) of this section which are equal to or exceed one-half of the primary insurance amount of her husband, shall be entitled to a wife''s insurance benefit for each month.',
    '42 U.S.C. § 402(b)',
    'USC',
    'Social Security',
    ARRAY['social security', 'wife benefits', 'spousal benefits', 'retirement', 'divorced spouse']
),
(
    'Divorced Wife''s Benefits',
    '402(b)(1)',
    'A divorced wife of an individual who is entitled to old-age or disability insurance benefits, if such divorced wife has attained age 62 and is not married, shall be entitled to benefits if: (A) she is the divorced wife of such individual, (B) she was married to such individual for a period of not less than 10 years immediately before the date the divorce became final, and (C) she is not entitled to old-age insurance benefits, or is entitled to old-age insurance benefits based on a primary insurance amount which is less than one-half of the primary insurance amount of such individual.',
    '42 U.S.C. § 402(b)(1)',
    'USC',
    'Social Security',
    ARRAY['divorced spouse benefits', 'social security', '10 year marriage', 'divorced wife', 'spousal benefits']
),
(
    'Divorced Spouse Benefits - Eligibility Requirements',
    '404.330',
    'You may be entitled to divorced spouse''s benefits on your former spouse''s earnings record if: (a) You were validly married to the worker under State law or you were deemed to be validly married; (b) You are divorced from the worker; (c) You are at least 62 years old; (d) You are not married; (e) You are not entitled to an old-age benefit that is equal to or larger than the full divorced spouse''s benefit; (f) The worker is entitled to old-age or disability benefits, or has died and was fully insured at death; and (g) You have filed an application for divorced spouse''s benefits.',
    '20 C.F.R. § 404.330',
    'CFR',
    'Social Security',
    ARRAY['divorced spouse', 'eligibility', 'social security regulations', 'benefits', 'marriage requirements']
);

-- Insert sample Utah family law statutes
INSERT INTO public.statutes (title, section, content, citation, category, keywords) VALUES
(
    'Divorce - Grounds',
    '30-3-1',
    'Divorce may be granted for any of the following causes: (1) impotency of the respondent at the time of marriage; (2) adultery committed by the respondent subsequent to marriage; (3) willful desertion of the petitioner by the respondent for more than one year; (4) willful neglect of the respondent to provide for the petitioner the common necessaries of life; (5) habitual drunkenness of the respondent; (6) conviction of the respondent of a felony; (7) cruel treatment of the petitioner by the respondent to the extent of causing bodily injury or great mental distress to the petitioner; (8) incurable insanity; (9) when the husband and wife have lived separately under a decree of separate maintenance of any state for three consecutive years without cohabitation; or (10) irreconcilable differences of the marriage.',
    'Utah Code § 30-3-1',
    'Family Law',
    ARRAY['divorce', 'grounds for divorce', 'irreconcilable differences', 'family law', 'marriage dissolution']
),
(
    'Property Division in Divorce',
    '30-3-5',
    'When a decree of divorce is rendered, the court may include in it equitable orders relating to the children, property, debts, and parties. The court shall include the following in every decree of divorce: (1) an order assigning responsibility for the payment of the reasonable and necessary medical and dental expenses of the dependent children; (2) if coverage is or becomes available at a reasonable cost, an order requiring the purchase and maintenance of appropriate health, hospital, and dental care insurance for the dependent children.',
    'Utah Code § 30-3-5',
    'Family Law',
    ARRAY['property division', 'divorce decree', 'equitable distribution', 'children', 'medical expenses']
);

-- Enable RLS on new tables
ALTER TABLE public.statutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.federal_law ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.regulations ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access to statutes" ON public.statutes FOR SELECT USING (true);
CREATE POLICY "Allow public read access to federal law" ON public.federal_law FOR SELECT USING (true);
CREATE POLICY "Allow public read access to regulations" ON public.regulations FOR SELECT USING (true);

-- Grant necessary permissions
GRANT SELECT ON public.statutes TO anon, authenticated;
GRANT SELECT ON public.federal_law TO anon, authenticated;
GRANT SELECT ON public.regulations TO anon, authenticated;
GRANT EXECUTE ON FUNCTION search_all_legal_sources TO anon, authenticated;
