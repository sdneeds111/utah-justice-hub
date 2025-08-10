import { supabase } from "../supabase"
import { mockData } from "../mock-data"

export interface LegalSource {
  id: string
  title: string
  citation: string
  summary: string
  content: string
  type: "case" | "statute" | "regulation"
  jurisdiction: string
  date: string
  relevanceScore: number
  stillGoodLaw?: {
    status: "good" | "questioned" | "overturned" | "limited"
    treatmentStatus: "positive" | "caution" | "negative"
    explanation?: string
    lastChecked?: string
  }
  keywords?: string[]
  legalArea?: string
}

export interface SearchOptions {
  limit?: number
  jurisdiction?: string
  dateRange?: {
    start: string
    end: string
  }
  legalArea?: string
  includeNegativeTreatment?: boolean
}

export async function searchLegalSources(query: string, options: SearchOptions = {}): Promise<LegalSource[]> {
  const { limit = 10, jurisdiction = "Utah", legalArea, includeNegativeTreatment = true } = options

  try {
    // Check if Supabase is configured
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      console.log("Supabase not configured, using mock data for RAG search")
      return searchMockData(query, options)
    }

    // Build the query with treatment status
    let queryBuilder = supabase.from("case_law").select(`
        id,
        title,
        citation,
        summary,
        full_text,
        legal_area,
        keywords,
        date_decided,
        court,
        still_good_law,
        treatment_status,
        status_explanation,
        last_status_check
      `)

    // Add text search
    if (query.trim()) {
      queryBuilder = queryBuilder.or(
        `title.ilike.%${query}%,summary.ilike.%${query}%,full_text.ilike.%${query}%,keywords.cs.{${query}}`,
      )
    }

    // Filter by legal area if specified
    if (legalArea) {
      queryBuilder = queryBuilder.ilike("legal_area", `%${legalArea}%`)
    }

    // Filter out negative treatment cases unless explicitly requested
    if (!includeNegativeTreatment) {
      queryBuilder = queryBuilder.neq("treatment_status", "negative")
    }

    // Order by relevance (date for now, could be enhanced with full-text search ranking)
    queryBuilder = queryBuilder.order("date_decided", { ascending: false }).limit(limit)

    const { data, error } = await queryBuilder

    if (error) {
      console.error("Supabase RAG search error:", error)
      return searchMockData(query, options)
    }

    // Transform Supabase data to LegalSource format
    const sources: LegalSource[] = (data || []).map((case_) => ({
      id: case_.id,
      title: case_.title,
      citation: case_.citation,
      summary: case_.summary,
      content: case_.full_text || case_.summary,
      type: "case" as const,
      jurisdiction: "Utah",
      date: case_.date_decided,
      relevanceScore: calculateRelevanceScore(case_, query),
      stillGoodLaw: {
        status: case_.still_good_law || "good",
        treatmentStatus: case_.treatment_status || "positive",
        explanation: case_.status_explanation,
        lastChecked: case_.last_status_check,
      },
      keywords: case_.keywords || [],
      legalArea: case_.legal_area,
    }))

    // Sort by relevance score
    return sources.sort((a, b) => b.relevanceScore - a.relevanceScore)
  } catch (error) {
    console.error("RAG search error:", error)
    return searchMockData(query, options)
  }
}

function searchMockData(query: string, options: SearchOptions): LegalSource[] {
  const { limit = 10, includeNegativeTreatment = true } = options

  // Filter mock cases based on query
  let filteredCases = mockData.cases.filter((case_) => {
    const searchText = `${case_.title} ${case_.summary} ${case_.area}`.toLowerCase()
    const queryLower = query.toLowerCase()
    return searchText.includes(queryLower)
  })

  // Filter out negative treatment if requested
  if (!includeNegativeTreatment) {
    filteredCases = filteredCases.filter((case_) => case_.stillGoodLaw?.treatmentStatus !== "negative")
  }

  // Transform to LegalSource format
  const sources: LegalSource[] = filteredCases.slice(0, limit).map((case_) => ({
    id: case_.id,
    title: case_.title,
    citation: case_.citation,
    summary: case_.summary,
    content: case_.fullText || case_.summary,
    type: "case" as const,
    jurisdiction: "Utah",
    date: case_.date,
    relevanceScore: calculateRelevanceScore(case_, query),
    stillGoodLaw: case_.stillGoodLaw || {
      status: "good",
      treatmentStatus: "positive",
    },
    keywords: case_.keywords || [],
    legalArea: case_.area,
  }))

  return sources.sort((a, b) => b.relevanceScore - a.relevanceScore)
}

function calculateRelevanceScore(case_: any, query: string): number {
  const queryLower = query.toLowerCase()
  let score = 0

  // Title match (highest weight)
  if (case_.title?.toLowerCase().includes(queryLower)) {
    score += 10
  }

  // Summary match
  if (case_.summary?.toLowerCase().includes(queryLower)) {
    score += 5
  }

  // Keywords match
  if (case_.keywords?.some((keyword: string) => keyword.toLowerCase().includes(queryLower))) {
    score += 3
  }

  // Legal area match
  if (case_.legal_area?.toLowerCase().includes(queryLower) || case_.area?.toLowerCase().includes(queryLower)) {
    score += 2
  }

  // Boost score for good law cases
  const stillGoodLaw = case_.still_good_law || case_.stillGoodLaw?.status || "good"
  if (stillGoodLaw === "good") {
    score += 2
  } else if (stillGoodLaw === "questioned" || stillGoodLaw === "limited") {
    score += 1
  }
  // Negative treatment cases get no boost

  // Recent cases get slight boost
  const caseDate = new Date(case_.date_decided || case_.date)
  const yearsSinceDecision = (Date.now() - caseDate.getTime()) / (1000 * 60 * 60 * 24 * 365)
  if (yearsSinceDecision < 5) {
    score += 1
  }

  return score
}

export async function getCaseTreatmentStatus(caseId: string) {
  try {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      // Return mock treatment data
      const mockCase = mockData.cases.find((c) => c.id === caseId)
      return mockCase?.stillGoodLaw || { status: "good", treatmentStatus: "positive" }
    }

    const { data, error } = await supabase.rpc("get_case_treatment", { case_id: caseId })

    if (error) {
      console.error("Error fetching case treatment:", error)
      return { status: "good", treatmentStatus: "positive" }
    }

    const treatment = data?.[0]
    if (!treatment) {
      return { status: "good", treatmentStatus: "positive" }
    }

    return {
      status: treatment.still_good_law || "good",
      treatmentStatus: treatment.treatment_status || "positive",
      explanation: treatment.status_explanation,
      negativeCount: treatment.negative_treatments || 0,
      positiveCount: treatment.positive_treatments || 0,
    }
  } catch (error) {
    console.error("Error in getCaseTreatmentStatus:", error)
    return { status: "good", treatmentStatus: "positive" }
  }
}
