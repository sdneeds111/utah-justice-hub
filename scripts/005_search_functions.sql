-- Advanced search functions for the Utah Justice AI platform

-- Function to get popular search terms
CREATE OR REPLACE FUNCTION get_popular_searches(limit_count INTEGER DEFAULT 5)
RETURNS TABLE(search_term TEXT, search_count BIGINT) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        sa.search_term,
        COUNT(*) as search_count
    FROM search_analytics sa
    WHERE sa.created_at >= NOW() - INTERVAL '30 days'
    GROUP BY sa.search_term
    ORDER BY search_count DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get popular questions from AI chat
CREATE OR REPLACE FUNCTION get_popular_questions(limit_count INTEGER DEFAULT 5)
RETURNS TABLE(question TEXT, ask_count BIGINT) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ach.question,
        COUNT(*) as ask_count
    FROM ai_chat_history ach
    WHERE ach.created_at >= NOW() - INTERVAL '30 days'
    GROUP BY ach.question
    ORDER BY ask_count DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get caselaw suggestions for autocomplete
CREATE OR REPLACE FUNCTION get_caselaw_suggestions(search_term TEXT, limit_count INTEGER DEFAULT 10)
RETURNS TABLE(suggestion TEXT) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT c.title as suggestion
    FROM caselaw c
    WHERE c.title ILIKE '%' || search_term || '%'
    UNION
    SELECT DISTINCT unnest(c.keywords) as suggestion
    FROM caselaw c
    WHERE EXISTS (
        SELECT 1 FROM unnest(c.keywords) as keyword
        WHERE keyword ILIKE '%' || search_term || '%'
    )
    ORDER BY suggestion
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to find relevant cases based on keywords
CREATE OR REPLACE FUNCTION find_relevant_cases(
    search_keywords TEXT[],
    legal_area_filter TEXT DEFAULT NULL,
    limit_count INTEGER DEFAULT 5
)
RETURNS TABLE(
    id TEXT,
    title TEXT,
    citation TEXT,
    court TEXT,
    date_decided DATE,
    summary TEXT,
    legal_area TEXT,
    relevance_score INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.title,
        c.citation,
        c.court,
        c.date_decided,
        c.summary,
        c.legal_area,
        (
            -- Calculate relevance score based on keyword matches
            CASE WHEN c.title ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') THEN 3 ELSE 0 END +
            CASE WHEN c.summary ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') THEN 2 ELSE 0 END +
            CASE WHEN c.keywords && search_keywords THEN 1 ELSE 0 END
        ) as relevance_score
    FROM caselaw c
    WHERE 
        (legal_area_filter IS NULL OR c.legal_area = legal_area_filter)
        AND (
            c.title ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') OR
            c.summary ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') OR
            c.keywords && search_keywords
        )
    ORDER BY relevance_score DESC, c.date_decided DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to log search analytics
CREATE OR REPLACE FUNCTION log_search(
    search_term TEXT,
    search_type TEXT,
    results_count INTEGER DEFAULT NULL,
    user_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    search_id UUID;
BEGIN
    INSERT INTO search_analytics (search_term, search_type, results_count, user_id)
    VALUES (search_term, search_type, results_count, user_id)
    RETURNING id INTO search_id;
    
    RETURN search_id;
END;
$$ LANGUAGE plpgsql;

-- Function for full-text search on caselaw
CREATE OR REPLACE FUNCTION search_caselaw_fulltext(
    search_query TEXT,
    legal_area_filter TEXT DEFAULT NULL,
    court_filter TEXT DEFAULT NULL,
    limit_count INTEGER DEFAULT 20
)
RETURNS TABLE(
    id TEXT,
    title TEXT,
    citation TEXT,
    court TEXT,
    date_decided DATE,
    summary TEXT,
    legal_area TEXT,
    keywords TEXT[],
    search_rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.title,
        c.citation,
        c.court,
        c.date_decided,
        c.summary,
        c.legal_area,
        c.keywords,
        ts_rank(
            to_tsvector('english', c.title || ' ' || c.summary || ' ' || array_to_string(c.keywords, ' ')),
            plainto_tsquery('english', search_query)
        ) as search_rank
    FROM caselaw c
    WHERE 
        to_tsvector('english', c.title || ' ' || c.summary || ' ' || array_to_string(c.keywords, ' ')) 
        @@ plainto_tsquery('english', search_query)
        AND (legal_area_filter IS NULL OR c.legal_area = legal_area_filter)
        AND (court_filter IS NULL OR c.court = court_filter)
    ORDER BY search_rank DESC, c.date_decided DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to get related forms based on legal area and keywords
CREATE OR REPLACE FUNCTION get_related_forms(
    legal_area_input TEXT,
    search_keywords TEXT[] DEFAULT NULL,
    limit_count INTEGER DEFAULT 5
)
RETURNS TABLE(
    id TEXT,
    title TEXT,
    form_number TEXT,
    category TEXT,
    description TEXT,
    legal_area TEXT,
    estimated_time INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        lf.id,
        lf.title,
        lf.form_number,
        lf.category,
        lf.description,
        lf.legal_area,
        lf.estimated_time
    FROM legal_forms lf
    WHERE 
        lf.legal_area = legal_area_input
        OR (
            search_keywords IS NOT NULL 
            AND (
                lf.title ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') OR
                lf.description ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%')
            )
        )
    ORDER BY 
        CASE WHEN lf.legal_area = legal_area_input THEN 1 ELSE 2 END,
        lf.title
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Create full-text search indexes
CREATE INDEX IF NOT EXISTS idx_caselaw_fulltext ON caselaw USING GIN(
    to_tsvector('english', title || ' ' || summary || ' ' || array_to_string(keywords, ' '))
);

CREATE INDEX IF NOT EXISTS idx_legal_forms_fulltext ON legal_forms USING GIN(
    to_tsvector('english', title || ' ' || description)
);
