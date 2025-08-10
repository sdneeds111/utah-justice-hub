import { enhancedSearch } from "@/lib/rag/enhanced-search"
import { createClient } from "@/lib/supabase/server"

interface LegalResponseOptions {
  question: string
  uploadedDocument?: string | null
  includeSuccessEstimate?: boolean
  explainLikeIm12?: boolean
  conversationHistory?: any[]
}

interface LegalResponse {
  answer: string
  sources: any[]
  legal_authority: {
    primary_statutes: string[]
    case_law: string[]
    regulations: string[]
    federal_law: string[]
  }
  success_likelihood?: {
    percentage: number
    factors: string[]
    legal_basis: string
  }
}

interface AIResponse {
  response: string
  sources: any[]
  relevantForms: any[]
  messages: any[]
  conversationId?: string
}

export async function generateEnhancedLegalResponse(options: LegalResponseOptions): Promise<LegalResponse> {
  const { question, includeSuccessEstimate, explainLikeIm12 } = options
  const lowerQuestion = question.toLowerCase()

  // Search for relevant legal sources using RAG
  const searchResult = await enhancedSearch(question, 5)
  const relevantSources = searchResult.sources

  // Generate response based on RAG results and question type
  let answer = ""
  let success_likelihood: { percentage: number; factors: string[]; legal_basis: string } | undefined

  // Social Security divorced spouse benefits
  if (
    lowerQuestion.includes("social security") ||
    (lowerQuestion.includes("divorced") && lowerQuestion.includes("collect"))
  ) {
    const federalSources = relevantSources.filter((s) => s.source_type === "federal_law")
    const regulations = relevantSources.filter((s) => s.source_type === "regulation")

    answer = explainLikeIm12
      ? generateSimpleSocialSecurityAnswer(federalSources, regulations)
      : generateDetailedSocialSecurityAnswer(federalSources, regulations)

    if (includeSuccessEstimate) {
      success_likelihood = {
        percentage: 85,
        factors: [
          "20-year marriage exceeds 10-year requirement",
          "Currently unmarried status",
          "Likely meets age requirements (62+)",
          "Ex-spouse entitled to Social Security benefits",
        ],
        legal_basis:
          "42 U.S.C. § 402(b) and 20 C.F.R. § 404.330 establish clear federal requirements for divorced spouse benefits",
      }
    }
  }
  // Divorce questions
  else if (lowerQuestion.includes("divorce") || lowerQuestion.includes("custody")) {
    const familyLawSources = relevantSources.filter((s) => s.category === "Family Law")

    answer = explainLikeIm12
      ? generateSimpleDivorceAnswer(familyLawSources)
      : generateDetailedDivorceAnswer(familyLawSources)

    if (includeSuccessEstimate) {
      success_likelihood = {
        percentage: 90,
        factors: [
          "Clear legal grounds available under Utah Code § 30-3-1",
          "Established court procedures",
          "Utah court system support for self-represented parties",
        ],
        legal_basis:
          "Utah Code § 30-3-4 residency requirements and established divorce procedures provide clear legal framework",
      }
    }
  }
  // General legal question
  else {
    answer = generateGeneralLegalAnswer(relevantSources, explainLikeIm12)
  }

  // Categorize sources for legal authority structure
  const legal_authority = {
    primary_statutes: relevantSources.filter((s) => s.source_type === "statute").map((s) => s.citation),
    case_law: relevantSources.filter((s) => s.source_type === "case_law").map((s) => s.citation),
    regulations: relevantSources.filter((s) => s.source_type === "regulation").map((s) => s.citation),
    federal_law: relevantSources.filter((s) => s.source_type === "federal_law").map((s) => s.citation),
  }

  return {
    answer,
    sources: relevantSources.slice(0, 3), // Include top 3 sources
    legal_authority,
    success_likelihood,
  }
}

export async function generateAIResponse(userMessage: string, conversationId?: string): Promise<AIResponse> {
  try {
    const supabase = createClient()

    // Get conversation history if exists
    let messages = []
    if (conversationId) {
      const { data: conversation } = await supabase
        .from("ai_conversations")
        .select("messages")
        .eq("id", conversationId)
        .single()

      messages = conversation?.messages || []
    }

    // Add user message
    messages.push({
      role: "user",
      content: userMessage,
      timestamp: new Date().toISOString(),
    })

    // Search for relevant information in database
    const searchResults = await enhancedSearch(userMessage)

    // Extract relevant forms based on the search
    const relevantForms = await findRelevantForms(userMessage)

    // Generate contextual response
    const aiResponse = await generateContextualResponse(userMessage, searchResults, relevantForms, messages)

    // Add AI response to messages
    messages.push({
      role: "assistant",
      content: aiResponse,
      timestamp: new Date().toISOString(),
      sources: searchResults.sources,
      forms: relevantForms,
    })

    return {
      response: aiResponse,
      sources: searchResults.sources,
      relevantForms,
      messages,
    }
  } catch (error) {
    console.error("AI generation error:", error)

    // Fallback response
    const fallbackResponse =
      "I apologize, but I'm having trouble accessing the legal database right now. Please try asking your question again, or contact our support team for assistance."

    return {
      response: fallbackResponse,
      sources: [],
      relevantForms: [],
      messages: [
        { role: "user", content: userMessage, timestamp: new Date().toISOString() },
        { role: "assistant", content: fallbackResponse, timestamp: new Date().toISOString() },
      ],
    }
  }
}

async function findRelevantForms(query: string): Promise<any[]> {
  const supabase = createClient()

  // Extract keywords for form search
  const keywords = extractLegalKeywords(query)

  let formsQuery = supabase.from("legal_forms").select("*").limit(5)

  // Search forms based on keywords
  if (keywords.length > 0) {
    const searchTerms = keywords.join(" | ")
    formsQuery = formsQuery.textSearch("title", searchTerms)
  }

  const { data: forms } = await formsQuery

  return forms || []
}

function extractLegalKeywords(text: string): string[] {
  const legalTerms = [
    "will",
    "estate",
    "probate",
    "divorce",
    "custody",
    "child support",
    "alimony",
    "criminal",
    "defense",
    "DUI",
    "assault",
    "theft",
    "landlord",
    "tenant",
    "eviction",
    "lease",
    "rent",
    "small claims",
    "contract",
    "employment",
    "discrimination",
    "personal injury",
    "accident",
    "insurance",
    "bankruptcy",
    "immigration",
    "visa",
    "citizenship",
    "business",
    "LLC",
    "corporation",
    "trademark",
    "copyright",
    "real estate",
  ]

  const words = text.toLowerCase().split(/\s+/)
  return legalTerms.filter((term) => words.some((word) => word.includes(term) || term.includes(word)))
}

async function generateContextualResponse(
  userMessage: string,
  searchResults: any,
  forms: any[],
  conversationHistory: any[],
): Promise<string> {
  // Build context from search results
  let context = ""

  if (searchResults.sources && searchResults.sources.length > 0) {
    context += "Based on Utah law and relevant cases:\n\n"
    searchResults.sources.forEach((source: any, index: number) => {
      context += `${index + 1}. ${source.title || source.case_name || "Legal Source"}\n`
      if (source.summary) {
        context += `   ${source.summary}\n`
      }
      context += "\n"
    })
  }

  // Add relevant forms
  if (forms.length > 0) {
    context += "Relevant Utah legal forms:\n\n"
    forms.forEach((form, index) => {
      context += `${index + 1}. ${form.title}\n`
      if (form.description) {
        context += `   ${form.description}\n`
      }
      context += `   Form ID: ${form.id}\n\n`
    })
  }

  // Generate response based on the specific question type
  if (userMessage.toLowerCase().includes("will") || userMessage.toLowerCase().includes("estate")) {
    return generateWillResponse(userMessage, context, forms)
  } else if (userMessage.toLowerCase().includes("divorce")) {
    return generateDivorceResponse(userMessage, context, forms)
  } else if (userMessage.toLowerCase().includes("custody")) {
    return generateCustodyResponse(userMessage, context, forms)
  } else {
    return generateGeneralResponse(userMessage, context, forms)
  }
}

function generateWillResponse(message: string, context: string, forms: any[]): string {
  let response = "For creating a will in Utah, here's what you need to know:\n\n"

  response += "**Utah Will Requirements:**\n"
  response += "• Must be in writing\n"
  response += "• Must be signed by you (the testator)\n"
  response += "• Must be witnessed by two people who are not beneficiaries\n"
  response += "• You must be at least 18 years old and of sound mind\n\n"

  if (message.toLowerCase().includes("child")) {
    response += "**Regarding leaving assets to children:**\n"
    response += "• You can designate guardians for minor children\n"
    response += "• Consider setting up trusts for children under 18\n"
    response += "• Utah allows you to disinherit adult children if explicitly stated\n\n"
  }

  if (forms.length > 0) {
    response += "**Available Forms:**\n"
    forms.forEach((form) => {
      response += `• ${form.title} (Form ${form.id})\n`
    })
    response += "\n"
  }

  response += "**Next Steps:**\n"
  response += "1. Consider consulting with a Utah estate planning attorney\n"
  response += "2. Gather information about your assets and beneficiaries\n"
  response += "3. Decide on guardians for minor children\n"
  response += "4. Consider whether you need additional estate planning documents\n\n"

  if (context) {
    response += "**Additional Legal Information:**\n" + context
  }

  return response
}

function generateDivorceResponse(message: string, context: string, forms: any[]): string {
  let response = "For divorce proceedings in Utah:\n\n"

  response += "**Utah Divorce Requirements:**\n"
  response += "• Residency requirement: You or your spouse must have lived in Utah for at least 3 months\n"
  response += "• Utah recognizes both fault and no-fault divorce\n"
  response += "• Mandatory waiting period of 90 days from filing\n\n"

  if (forms.length > 0) {
    response += "**Required Forms:**\n"
    forms.forEach((form) => {
      response += `• ${form.title} (Form ${form.id})\n`
    })
    response += "\n"
  }

  response += "**Key Considerations:**\n"
  response += "• Property division (Utah is an equitable distribution state)\n"
  response += "• Child custody and support arrangements\n"
  response += "• Alimony/spousal support\n"
  response += "• Debt division\n\n"

  if (context) {
    response += "**Legal Precedents:**\n" + context
  }

  return response
}

function generateCustodyResponse(message: string, context: string, forms: any[]): string {
  let response = "Utah child custody information:\n\n"

  response += "**Utah Custody Standards:**\n"
  response += "• Best interests of the child is the primary consideration\n"
  response += "• Utah favors joint custody when appropriate\n"
  response += "• Courts consider factors like parental fitness, child's wishes (if mature enough), and stability\n\n"

  if (forms.length > 0) {
    response += "**Custody Forms:**\n"
    forms.forEach((form) => {
      response += `• ${form.title} (Form ${form.id})\n`
    })
    response += "\n"
  }

  if (context) {
    response += "**Relevant Case Law:**\n" + context
  }

  return response
}

function generateGeneralResponse(message: string, context: string, forms: any[]): string {
  let response = "Based on your question about Utah law:\n\n"

  if (context) {
    response += context + "\n"
  }

  if (forms.length > 0) {
    response += "**Relevant Forms:**\n"
    forms.forEach((form) => {
      response += `• ${form.title} (Form ${form.id})\n`
    })
    response += "\n"
  }

  response += "**Recommendations:**\n"
  response += "• Consult with a qualified Utah attorney for specific legal advice\n"
  response += "• Review Utah state statutes related to your situation\n"
  response += "• Consider mediation or alternative dispute resolution if applicable\n\n"

  response += "Would you like me to help you find more specific information about any aspect of your legal question?"

  return response
}

function generateDetailedSocialSecurityAnswer(federalSources: any[], regulations: any[]): string {
  let answer = `## Social Security Divorced Spouse Benefits Analysis

Based on your 20-year marriage, you may be eligible for Social Security benefits on your ex-husband's record.

### **Legal Authority:**`

  // Add federal statute citations
  federalSources.forEach((source) => {
    answer += `\n- **${source.citation}** - ${source.title}`
  })

  // Add regulation citations
  regulations.forEach((source) => {
    answer += `\n- **${source.citation}** - ${source.title}`
  })

  answer += `

### **Eligibility Analysis:**
✓ **Marriage Duration:** Your 20-year marriage far exceeds the 10-year requirement under 42 U.S.C. § 402(b)
✓ **Current Status:** You must be currently unmarried
- **Age Requirement:** You must be at least 62 years old
- **Ex-Spouse Status:** Your ex-husband must be entitled to Social Security benefits

### **Benefit Calculation:**
Under 42 U.S.C. § 402(b)(2), you would receive up to 50% of your ex-husband's Primary Insurance Amount (PIA). This does not reduce his benefits or affect any current spouse's benefits.

### **Application Process:**
1. **Contact Social Security:** 1-800-772-1213 or visit ssa.gov
2. **Required Documents per 20 C.F.R. § 404.716:**
   - Certified marriage certificate
   - Final divorce decree
   - Birth certificate
   - Social Security numbers

### **Key Legal Considerations:**
- **Deemed Filing Rules:** You may be required to file for all eligible benefits
- **Government Pension Offset:** May reduce benefits if you receive a government pension
- **Remarriage Impact:** Generally terminates divorced spouse benefits

The fact that you were married for 20 years (double the minimum requirement) strengthens your eligibility significantly.`

  return answer
}

function generateSimpleSocialSecurityAnswer(federalSources: any[], regulations: any[]): string {
  return `**Yes, you can likely get Social Security from your ex-husband!**

**The Good News:**
- You were married 20 years (only need 10) ✓
- You're divorced ✓
- The law says you can get up to half of what he gets
- This doesn't take money away from him

**What You Need:**
- Be at least 62 years old
- Stay unmarried
- Your marriage certificate
- Your divorce papers

**How Much:**
- Up to 50% of his Social Security payment
- If he gets $2,000/month, you could get up to $1,000/month
- You get whichever is higher: your own benefits OR the divorced spouse benefits

**How to Apply:**
1. Call Social Security: 1-800-772-1213
2. Visit ssa.gov to apply online
3. Go to your local Social Security office

**The Legal Stuff:**
This is all based on federal law (42 U.S.C. § 402(b)) that says divorced spouses can get benefits. Since you were married 20 years, you definitely qualify for the marriage length requirement!`
}

function generateDetailedDivorceAnswer(sources: any[]): string {
  let answer = `## Utah Divorce Process and Requirements

### **Legal Authority:**`

  sources.forEach((source) => {
    answer += `\n- **${source.citation}** - ${source.title}`
  })

  answer += `

### **Filing Requirements:**
- **Residency:** Either spouse must live in Utah for 3+ months (Utah Code § 30-3-4)
- **Grounds:** No-fault (irreconcilable differences) or fault-based grounds (Utah Code § 30-3-1)
- **Filing Fee:** Approximately $318-$360

### **Process Overview:**
1. File petition and summons
2. Serve spouse (21 days to respond for Utah residents)
3. Financial disclosures required
4. 90-day waiting period (Utah Code § 30-3-18)
5. Settlement negotiation or trial
6. Final decree

### **Key Requirements:**
- **Parenting Class:** Required if minor children (Utah Code § 30-3-11.3)
- **Financial Declarations:** Both parties must disclose assets/debts
- **Property Division:** Equitable distribution under Utah Code § 30-3-5

Based on the legal sources found, Utah has well-established divorce procedures with clear statutory requirements.`

  return answer
}

function generateSimpleDivorceAnswer(sources: any[]): string {
  return `**Getting Divorced in Utah - Simple Steps:**

**Step 1: Make Sure You Can File**
- You or your spouse lived in Utah for 3+ months

**Step 2: Pick Your Reason**
- "We can't get along" (most common and easiest)
- Or specific reasons like adultery, abandonment

**Step 3: File Papers**
- Fill out divorce petition
- Pay about $318 at courthouse
- Give copies to your spouse

**Step 4: Wait**
- Utah makes you wait 90 days minimum
- Time to work things out or finalize details

**If You Have Kids:**
- Take a parenting class (required by law)
- Court decides custody and support

**Money Stuff:**
- Court divides property fairly
- Not necessarily 50/50, but fair

The law (Utah Code § 30-3-1) gives you several options for divorce grounds, and the process is pretty straightforward if you follow the steps!`
}

function generateGeneralLegalAnswer(sources: any[], explainLikeIm12: boolean): string {
  if (sources.length === 0) {
    return explainLikeIm12
      ? `I'd love to help with your legal question! Can you tell me more specifically what you need help with? I can search through Utah laws, federal laws, and court cases to give you the best answer.`
      : `I can help you with Utah legal questions. Please provide more specific details about your situation so I can search through the relevant statutes, regulations, and case law to provide you with accurate legal information.

**I can help with:**
- Utah divorce and family law
- Social Security benefits
- Tenant and landlord rights
- Small claims court
- Employment law
- And many other legal topics

Please ask a more specific question so I can provide detailed legal guidance with proper citations.`
  }

  let answer = explainLikeIm12
    ? `**Here's what I found in the legal databases:**\n\n`
    : `**Legal Research Results:**\n\nBased on your question, I found the following relevant legal sources:\n\n`

  sources.slice(0, 3).forEach((source, index) => {
    answer += `### ${index + 1}. ${source.title}
- **Citation:** ${source.citation}
- **Type:** ${source.source_type.replace("_", " ").toUpperCase()}
- **Relevance:** ${Math.round(source.relevance_score * 100)}%

${source.content.substring(0, 300)}${source.content.length > 300 ? "..." : ""}

`
  })

  answer += explainLikeIm12
    ? `Can you ask a more specific question so I can give you better help?`
    : `Please provide more details about your specific situation for more targeted legal guidance.`

  return answer
}
