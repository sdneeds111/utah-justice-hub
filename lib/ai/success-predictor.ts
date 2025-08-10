import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { searchLegalSources } from "@/lib/rag/search"

export interface SuccessLikelihood {
  percentage: number
  confidence: "high" | "medium" | "low"
  reasoning: string
  factors: {
    positive: Array<{
      factor: string
      impact: "high" | "medium" | "low"
      explanation: string
    }>
    negative: Array<{
      factor: string
      impact: "high" | "medium" | "low"
      explanation: string
    }>
  }
  comparableCases: Array<{
    title: string
    citation: string
    outcome: "won" | "lost" | "settled"
    similarity: number
    keyFactors: string[]
  }>
  recommendations: string[]
  timeline: {
    estimated: string
    factors: string[]
  }
}

export async function predictSuccessLikelihood(
  caseDescription: string,
  legalArea: string,
  userGoal: string,
  evidence?: string[],
): Promise<SuccessLikelihood> {
  console.log("🎯 Analyzing success likelihood...")

  // Search for similar cases
  const similarCases = await findSimilarCases(caseDescription, legalArea)

  // Analyze factors
  const factors = await analyzeSuccessFactors(caseDescription, legalArea, userGoal, evidence)

  // Calculate likelihood
  const likelihood = await calculateLikelihood(caseDescription, factors, similarCases)

  // Generate recommendations
  const recommendations = await generateRecommendations(caseDescription, factors, likelihood)

  // Estimate timeline
  const timeline = await estimateTimeline(legalArea, caseDescription, likelihood)

  return {
    percentage: likelihood.percentage,
    confidence: likelihood.confidence,
    reasoning: likelihood.reasoning,
    factors,
    comparableCases: similarCases,
    recommendations,
    timeline,
  }
}

async function findSimilarCases(caseDescription: string, legalArea: string) {
  // Search for cases in the same legal area
  const legalSources = await searchLegalSources(caseDescription, {
    limit: 10,
    legalArea,
    includeNegativeTreatment: false,
  })

  const comparableCases = []

  for (const source of legalSources.slice(0, 5)) {
    const { text } = await generateText({
      model: openai("gpt-4o"),
      system: `Analyze case similarity and outcome. Determine if the case was won, lost, or settled, and rate similarity 0-100.`,
      prompt: `Case: ${source.title}
      Summary: ${source.summary}
      
      User's situation: ${caseDescription}
      
      Analyze:
      1. Outcome (won/lost/settled)
      2. Similarity percentage (0-100)
      3. Key factors that made this case succeed or fail
      
      Format: "Outcome: [won/lost/settled] | Similarity: [0-100] | Factors: [factor1, factor2, factor3]"`,
    })

    const parts = text.split(" | ")
    const outcome = parts[0]?.replace("Outcome: ", "").trim() as "won" | "lost" | "settled"
    const similarity = Number.parseInt(parts[1]?.replace("Similarity: ", "") || "0")
    const factors = parts[2]?.replace("Factors: ", "").split(", ") || []

    comparableCases.push({
      title: source.title,
      citation: source.citation,
      outcome,
      similarity,
      keyFactors: factors,
    })
  }

  return comparableCases.sort((a, b) => b.similarity - a.similarity)
}

async function analyzeSuccessFactors(
  caseDescription: string,
  legalArea: string,
  userGoal: string,
  evidence?: string[],
) {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `You are a Utah legal expert analyzing success factors. Identify positive and negative factors with their impact levels.`,
    prompt: `Case: ${caseDescription}
    Legal Area: ${legalArea}
    Goal: ${userGoal}
    Evidence: ${evidence?.join(", ") || "Not specified"}
    
    Analyze positive and negative factors affecting success likelihood.
    
    For each factor, assess impact: high/medium/low
    
    Return JSON:
    {
      "positive": [
        {"factor": "...", "impact": "high|medium|low", "explanation": "..."}
      ],
      "negative": [
        {"factor": "...", "impact": "high|medium|low", "explanation": "..."}
      ]
    }`,
  })

  try {
    return JSON.parse(text)
  } catch (error) {
    return {
      positive: [
        { factor: "Legal claim exists", impact: "medium" as const, explanation: "You have a basis for legal action" },
      ],
      negative: [
        { factor: "Analysis incomplete", impact: "low" as const, explanation: "Unable to fully analyze all factors" },
      ],
    }
  }
}

async function calculateLikelihood(caseDescription: string, factors: any, similarCases: any[]) {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `Calculate realistic success likelihood based on factors and similar cases. Be conservative and honest.`,
    prompt: `Case: ${caseDescription}
    
    Positive factors: ${factors.positive?.length || 0}
    Negative factors: ${factors.negative?.length || 0}
    
    Similar cases outcomes:
    ${similarCases.map((c) => `${c.outcome} (${c.similarity}% similar)`).join(", ")}
    
    Calculate:
    1. Success percentage (0-100, be realistic)
    2. Confidence level (high/medium/low)
    3. Reasoning (2-3 sentences)
    
    JSON format:
    {
      "percentage": 0-100,
      "confidence": "high|medium|low",
      "reasoning": "..."
    }`,
  })

  try {
    return JSON.parse(text)
  } catch (error) {
    return {
      percentage: 50,
      confidence: "low" as const,
      reasoning: "Unable to calculate precise likelihood due to analysis limitations.",
    }
  }
}

async function generateRecommendations(caseDescription: string, factors: any, likelihood: any) {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `Provide specific, actionable recommendations to improve success chances.`,
    prompt: `Case: ${caseDescription}
    Success likelihood: ${likelihood.percentage}%
    
    Key weaknesses: ${factors.negative?.map((f: any) => f.factor).join(", ")}
    
    Provide 3-5 specific recommendations to improve chances:
    - Address weaknesses
    - Strengthen case
    - Practical next steps
    
    Return as JSON array: ["rec1", "rec2", ...]`,
  })

  try {
    return JSON.parse(text)
  } catch (error) {
    return [
      "Gather additional evidence to support your case",
      "Consult with a Utah attorney for professional guidance",
      "Document all relevant facts and communications",
      "Research Utah-specific laws and procedures",
    ]
  }
}

async function estimateTimeline(legalArea: string, caseDescription: string, likelihood: any) {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `Estimate realistic timeline for Utah legal cases in this area.`,
    prompt: `Legal area: ${legalArea}
    Case type: ${caseDescription}
    Success likelihood: ${likelihood.percentage}%
    
    Estimate:
    1. Typical timeline for this type of case in Utah
    2. Factors that could speed up or slow down the process
    
    JSON format:
    {
      "estimated": "X months to Y years",
      "factors": ["factor1", "factor2", ...]
    }`,
  })

  try {
    return JSON.parse(text)
  } catch (error) {
    return {
      estimated: "6 months to 2 years",
      factors: ["Court scheduling", "Case complexity", "Settlement negotiations"],
    }
  }
}
