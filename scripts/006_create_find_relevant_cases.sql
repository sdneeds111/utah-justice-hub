-- Create function to find relevant cases based on keywords and legal area
CREATE OR REPLACE FUNCTION public.find_relevant_cases(
    legal_area_filter TEXT DEFAULT NULL,
    limit_count INTEGER DEFAULT 5,
    search_keywords TEXT[] DEFAULT NULL
)
RETURNS TABLE (
    id TEXT,
    title TEXT,
    citation TEXT,
    court TEXT,
    date_decided DATE,
    summary TEXT,
    legal_area TEXT,
    relevance_score INTEGER
) 
LANGUAGE plpgsql
AS $$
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
        CASE 
            WHEN search_keywords IS NOT NULL AND array_length(search_keywords, 1) > 0 THEN
                -- Calculate relevance score based on keyword matches
                (
                    CASE WHEN c.title ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') THEN 30 ELSE 0 END +
                    CASE WHEN c.summary ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') THEN 20 ELSE 0 END +
                    CASE WHEN c.legal_area = legal_area_filter THEN 25 ELSE 0 END +
                    -- Boost recent cases
                    CASE WHEN c.date_decided > CURRENT_DATE - INTERVAL '5 years' THEN 15 ELSE 5 END
                )
            ELSE 50
        END as relevance_score
    FROM caselaw c
    WHERE 
        (legal_area_filter IS NULL OR c.legal_area = legal_area_filter)
        AND (
            search_keywords IS NULL 
            OR array_length(search_keywords, 1) = 0
            OR c.title ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%')
            OR c.summary ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%')
        )
    ORDER BY 
        CASE 
            WHEN search_keywords IS NOT NULL AND array_length(search_keywords, 1) > 0 THEN
                (
                    CASE WHEN c.title ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') THEN 30 ELSE 0 END +
                    CASE WHEN c.summary ILIKE ANY(SELECT '%' || unnest(search_keywords) || '%') THEN 20 ELSE 0 END +
                    CASE WHEN c.legal_area = legal_area_filter THEN 25 ELSE 0 END +
                    CASE WHEN c.date_decided > CURRENT_DATE - INTERVAL '5 years' THEN 15 ELSE 5 END
                )
            ELSE 50
        END DESC,
        c.date_decided DESC
    LIMIT limit_count;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.find_relevant_cases TO anon, authenticated;
