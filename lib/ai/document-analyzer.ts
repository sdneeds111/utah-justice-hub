import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { searchLegalSources } from "@/lib/rag/search"

export interface DocumentAnalysis {
  summary: string
  legalIssues: Array<{
    issue: string
    severity: "high" | "medium" | "low"
    description: string
    relevantLaw: string
    suggestedAction: string
  }>
  strengthAssessment: {
    overallStrength: "strong" | "moderate" | "weak"
    likelihood: number // 0-100
    strengths: string[]
    weaknesses: string[]
    recommendations: string[]
  }
  relevantCases: Array<{
    title: string
    citation: string
    relevance: string
    outcome: string
  }>
  nextSteps: string[]
  plainEnglishExplanation: string
}

export interface DocumentType {
  type: "complaint" | "answer" | "motion" | "contract" | "evidence" | "correspondence" | "other"
  confidence: number
}

export async function analyzeDocument(
  documentText: string,
  documentType?: string,
  userContext?: string,
): Promise<DocumentAnalysis> {
  console.log("🔍 Starting document analysis...")

  // First, determine document type if not provided
  const detectedType = documentType || (await detectDocumentType(documentText))
  console.log(`📄 Document type: ${detectedType}`)

  // Extract key legal concepts and issues
  const legalIssues = await extractLegalIssues(documentText, detectedType)
  console.log(`⚖️ Found ${legalIssues.length} legal issues`)

  // Search for relevant cases and precedents
  const relevantCases = await findRelevantPrecedents(documentText, legalIssues)
  console.log(`📚 Found ${relevantCases.length} relevant cases`)

  // Assess strength and likelihood of success
  const strengthAssessment = await assessCaseStrength(documentText, detectedType, legalIssues, relevantCases)
  console.log(`💪 Strength assessment: ${strengthAssessment.overallStrength}`)

  // Generate plain English explanation
  const plainEnglishExplanation = await generatePlainEnglishExplanation(
    documentText,
    detectedType,
    legalIssues,
    strengthAssessment,
  )

  // Generate summary and next steps
  const { summary, nextSteps } = await generateSummaryAndSteps(
    documentText,
    detectedType,
    legalIssues,
    strengthAssessment,
  )

  return {
    summary,
    legalIssues,
    strengthAssessment,
    relevantCases,
    nextSteps,
    plainEnglishExplanation,
  }
}

async function detectDocumentType(documentText: string): Promise<string> {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `You are a legal document classifier. Analyze the document and classify it as one of:
    - complaint (lawsuit filing)
    - answer (response to complaint)
    - motion (court request)
    - contract (agreement)
    - evidence (supporting documents)
    - correspondence (letters, emails)
    - other

    Respond with just the classification word.`,
    prompt: `Classify this document:\n\n${documentText.substring(0, 2000)}...`,
  })

  return text.trim().toLowerCase()
}

async function extractLegalIssues(
  documentText: string,
  documentType: string,
): Promise<DocumentAnalysis["legalIssues"]> {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `You are a Utah legal expert. Analyze the document and identify specific legal issues.
    
    For each issue, provide:
    1. The specific legal issue
    2. Severity (high/medium/low)
    3. Description of the issue
    4. Relevant Utah law or legal principle
    5. Suggested action
    
    Focus on Utah state law and procedures. Format as JSON array.`,
    prompt: `Document type: ${documentType}
    
    Document content:
    ${documentText}
    
    Identify all legal issues in this document. Consider:
    - Procedural issues (deadlines, filing requirements)
    - Substantive legal claims
    - Potential defenses
    - Evidence problems
    - Jurisdictional issues
    
    Return as JSON array with format:
    [{"issue": "...", "severity": "high|medium|low", "description": "...", "relevantLaw": "...", "suggestedAction": "..."}]`,
  })

  try {
    return JSON.parse(text)
  } catch (error) {
    console.error("Error parsing legal issues:", error)
    return []
  }
}

async function findRelevantPrecedents(
  documentText: string,
  legalIssues: DocumentAnalysis["legalIssues"],
): Promise<DocumentAnalysis["relevantCases"]> {
  // Extract key terms for case search
  const searchTerms = legalIssues.map((issue) => issue.issue).join(" ")

  // Search for relevant cases using RAG
  const legalSources = await searchLegalSources(searchTerms, {
    limit: 5,
    includeNegativeTreatment: false, // Only good law for precedent analysis
  })

  // Analyze relevance of each case
  const relevantCases: DocumentAnalysis["relevantCases"] = []

  for (const source of legalSources) {
    const { text } = await generateText({
      model: openai("gpt-4o"),
      system: `You are analyzing case relevance. Explain how this case relates to the user's document and what the outcome means for their situation.`,
      prompt: `Case: ${source.title} - ${source.citation}
      Summary: ${source.summary}
      
      User's document issues: ${legalIssues.map((i) => i.issue).join(", ")}
      
      Explain:
      1. How this case is relevant (1-2 sentences)
      2. What the outcome was and what it means for the user's situation
      
      Format: "Relevance: [explanation] | Outcome: [outcome and meaning]"`,
    })

    const parts = text.split(" | ")
    relevantCases.push({
      title: source.title,
      citation: source.citation,
      relevance: parts[0]?.replace("Relevance: ", "") || "Related to your legal issues",
      outcome: parts[1]?.replace("Outcome: ", "") || "See case details for outcome analysis",
    })
  }

  return relevantCases
}

async function assessCaseStrength(
  documentText: string,
  documentType: string,
  legalIssues: DocumentAnalysis["legalIssues"],
  relevantCases: DocumentAnalysis["relevantCases"],
): Promise<DocumentAnalysis["strengthAssessment"]> {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `You are a Utah legal expert providing case strength analysis. Be realistic and balanced.
    
    Assess:
    1. Overall strength (strong/moderate/weak)
    2. Likelihood of success (0-100%)
    3. Key strengths
    4. Key weaknesses  
    5. Recommendations
    
    Consider Utah law, precedents, and practical factors. Be honest about weaknesses.`,
    prompt: `Document type: ${documentType}
    
    Legal issues identified:
    ${legalIssues.map((issue) => `- ${issue.issue} (${issue.severity}): ${issue.description}`).join("\n")}
    
    Relevant precedents:
    ${relevantCases.map((case_) => `- ${case_.title}: ${case_.relevance}`).join("\n")}
    
    Document excerpt:
    ${documentText.substring(0, 1500)}...
    
    Provide realistic assessment in JSON format:
    {
      "overallStrength": "strong|moderate|weak",
      "likelihood": 0-100,
      "strengths": ["strength1", "strength2", ...],
      "weaknesses": ["weakness1", "weakness2", ...],
      "recommendations": ["rec1", "rec2", ...]
    }`,
  })

  try {
    return JSON.parse(text)
  } catch (error) {
    console.error("Error parsing strength assessment:", error)
    return {
      overallStrength: "moderate" as const,
      likelihood: 50,
      strengths: ["Document contains relevant legal claims"],
      weaknesses: ["Analysis incomplete due to parsing error"],
      recommendations: ["Consult with an attorney for detailed review"],
    }
  }
}

async function generatePlainEnglishExplanation(
  documentText: string,
  documentType: string,
  legalIssues: DocumentAnalysis["legalIssues"],
  strengthAssessment: DocumentAnalysis["strengthAssessment"],
): Promise<string> {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `You are explaining legal concepts to a 12-year-old. Use simple words, analogies, and clear explanations.
    
    Rules:
    - No legal jargon
    - Use everyday examples
    - Explain "why" things matter
    - Be encouraging but honest
    - Use analogies kids understand`,
    prompt: `Document type: ${documentType}
    
    Legal issues: ${legalIssues.map((i) => i.issue).join(", ")}
    
    Case strength: ${strengthAssessment.overallStrength} (${strengthAssessment.likelihood}% chance)
    
    Explain this legal situation like you're talking to a 12-year-old:
    
    1. What this document is (use simple analogy)
    2. What the main problems or issues are
    3. How strong their position is (use sports/game analogy)
    4. What they should do next
    
    Make it encouraging but realistic. Use analogies like:
    - Legal cases are like games with rules
    - Evidence is like proof in a mystery
    - Courts are like referees
    - Laws are like rules everyone has to follow`,
  })

  return text
}

async function generateSummaryAndSteps(
  documentText: string,
  documentType: string,
  legalIssues: DocumentAnalysis["legalIssues"],
  strengthAssessment: DocumentAnalysis["strengthAssessment"],
): Promise<{ summary: string; nextSteps: string[] }> {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `Provide a concise summary and actionable next steps for this legal document analysis.`,
    prompt: `Document type: ${documentType}
    Issues: ${legalIssues.length} identified
    Strength: ${strengthAssessment.overallStrength}
    
    Provide:
    1. Brief summary (2-3 sentences)
    2. Prioritized next steps (3-5 specific actions)
    
    Format as JSON:
    {
      "summary": "...",
      "nextSteps": ["step1", "step2", ...]
    }`,
  })

  try {
    return JSON.parse(text)
  } catch (error) {
    return {
      summary: `This ${documentType} has been analyzed and ${legalIssues.length} legal issues were identified. The overall case strength appears ${strengthAssessment.overallStrength}.`,
      nextSteps: [
        "Review the identified legal issues carefully",
        "Consider consulting with a Utah attorney",
        "Gather any missing evidence or documentation",
        "Check all relevant deadlines and filing requirements",
      ],
    }
  }
}

export async function explainLawLikeImTwelve(legalConcept: string, context?: string): Promise<string> {
  const { text } = await generateText({
    model: openai("gpt-4o"),
    system: `You are the world's best teacher at explaining legal concepts to 12-year-olds.
    
    Rules:
    - Use simple, everyday words
    - Give relatable analogies and examples
    - Explain WHY the law exists
    - Make it interesting and memorable
    - No scary legal jargon
    - Use examples kids understand (school, games, family)`,
    prompt: `Explain this legal concept like I'm 12 years old: "${legalConcept}"
    
    ${context ? `Context: ${context}` : ""}
    
    Make it:
    - Easy to understand
    - Interesting with good analogies
    - Explain why this law exists
    - Give a simple example
    
    Start with "Imagine..." or "Think of it like..." or "You know how..."`,
  })

  return text
}
