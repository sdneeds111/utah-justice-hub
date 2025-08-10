import { createClient } from "@supabase/supabase-js"
import { openai } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { z } from "zod"

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

// Schema for extracting legal concepts from queries
const LegalConceptsSchema = z.object({
  legalArea: z.string().describe("Primary legal area (family, criminal, civil, etc.)"),
  keywords: z.array(z.string()).describe("Key legal terms and concepts"),
  intent: z.enum(["information", "forms", "procedure", "case_law", "statute"]).describe("What the user is seeking"),
  urgency: z.enum(["low", "medium", "high"]).describe("Urgency level of the legal matter"),
})

export async function legalSearch(query: string) {
  try {
    // Extract legal concepts from the query using AI
    const { object: concepts } = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: LegalConceptsSchema,
      prompt: `Analyze this legal query and extract key information: "${query}"`,
    })

    // Generate embedding for semantic search
    const embeddingResponse = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "text-embedding-3-small",
        input: query,
      }),
    })

    const embeddingData = await embeddingResponse.json()
    const embedding = embeddingData.data[0].embedding

    // Search statutes with similarity
    const { data: statutes, error: statutesError } = await supabase.rpc("search_statutes", {
      query_embedding: embedding,
      similarity_threshold: 0.7,
      match_count: 5,
    })

    // Search related cases
    const { data: cases, error: casesError } = await supabase.rpc("search_cases", {
      query_embedding: embedding,
      similarity_threshold: 0.6,
      match_count: 3,
    })

    // Search legal forms
    const forms = await findRelevantForms(concepts.keywords, concepts.legalArea)

    // Search legal dictionary
    const dictionary = await searchLegalDictionary(concepts.keywords)

    // Search legal resources
    const resources = await searchLegalResources(concepts.keywords, concepts.legalArea)

    return {
      concepts,
      statutes: statutes || [],
      cases: cases || [],
      forms: forms || [],
      dictionary: dictionary || [],
      resources: resources || [],
      errors: {
        statutes: statutesError?.message,
        cases: casesError?.message,
      },
    }
  } catch (error) {
    console.error("Legal search error:", error)
    return {
      concepts: null,
      statutes: [],
      cases: [],
      forms: [],
      dictionary: [],
      resources: [],
      errors: { general: "Search failed" },
    }
  }
}

async function findRelevantForms(keywords: string[], legalArea: string) {
  try {
    const { data: forms } = await supabase
      .from("legal_forms")
      .select("*")
      .or(
        keywords
          .map((keyword) => `title.ilike.%${keyword}%,description.ilike.%${keyword}%,category.ilike.%${keyword}%`)
          .join(","),
      )
      .eq("jurisdiction", "Utah")
      .limit(5)

    return forms
  } catch (error) {
    console.error("Forms search error:", error)
    return []
  }
}

async function searchLegalDictionary(keywords: string[]) {
  try {
    const { data: definitions } = await supabase
      .from("legal_dictionary")
      .select("*")
      .or(keywords.map((keyword) => `term.ilike.%${keyword}%,definition.ilike.%${keyword}%`).join(","))
      .limit(3)

    return definitions
  } catch (error) {
    console.error("Dictionary search error:", error)
    return []
  }
}

async function searchLegalResources(keywords: string[], legalArea: string) {
  try {
    const { data: resources } = await supabase
      .from("legal_resources")
      .select("*")
      .or(
        keywords
          .map((keyword) => `title.ilike.%${keyword}%,description.ilike.%${keyword}%,content.ilike.%${keyword}%`)
          .join(","),
      )
      .eq("category", legalArea)
      .limit(5)

    return resources
  } catch (error) {
    console.error("Resources search error:", error)
    return []
  }
}

// Enhanced search with multiple strategies
export async function enhancedLegalSearch(query: string, context?: any) {
  const results = await legalSearch(query)

  // If no good results, try broader search
  if (results.statutes.length === 0 && results.cases.length === 0) {
    const broadKeywords = results.concepts?.keywords.slice(0, 2) || []
    if (broadKeywords.length > 0) {
      const broadResults = await legalSearch(broadKeywords.join(" "))
      return {
        ...results,
        statutes: broadResults.statutes,
        cases: broadResults.cases,
        searchStrategy: "broad",
      }
    }
  }

  return {
    ...results,
    searchStrategy: "precise",
  }
}
