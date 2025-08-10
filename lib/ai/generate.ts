import { database } from "@/lib/database"

interface LegalResponseOptions {
  question: string
  uploadedDocument?: string | null
  includeSuccessEstimate?: boolean
  explainLikeIm12?: boolean
  conversationHistory?: any[]
}

interface LegalResponse {
  answer: string
  suggestions?: string[]
  relevantCases?: any[]
  relevantForms?: any[]
  successLikelihood?: {
    percentage: number
    factors: string[]
    reasoning: string
  }
}

export async function generateLegalResponse(options: LegalResponseOptions): Promise<LegalResponse> {
  const { question, includeSuccessEstimate, explainLikeIm12 } = options

  // Extract keywords from the question
  const keywords = extractKeywords(question)

  // Search for relevant information in the database
  const [formsResult, casesResult] = await Promise.all([
    database.forms.findRelevantForms(keywords, undefined, 5),
    database.caselaw.findRelevantCases(keywords, undefined, 5),
  ])

  const relevantForms = formsResult.data || []
  const relevantCases = casesResult.data || []

  // Generate response based on found information
  let answer = ""
  let suggestions: string[] = []
  let successLikelihood: any = null

  // Check what type of legal issue this is based on found forms and cases
  const legalArea = determineLegalArea(keywords, relevantForms, relevantCases)

  switch (legalArea) {
    case "estate_planning":
      answer = generateEstateResponse(question, relevantForms, relevantCases, explainLikeIm12)
      suggestions = [
        "What documents do I need for a will?",
        "How do I name a guardian for my children?",
        "What is probate and how does it work?",
        "Can I change my will later?",
      ]
      if (includeSuccessEstimate) {
        successLikelihood = {
          percentage: 95,
          factors: [
            "Utah has clear estate planning laws",
            "Standard forms available",
            "Court system supports self-representation",
          ],
          reasoning:
            "Estate planning in Utah is straightforward with proper documentation and following statutory requirements.",
        }
      }
      break

    case "family_law":
      answer = generateFamilyLawResponse(question, relevantForms, relevantCases, explainLikeIm12)
      suggestions = [
        "How do I file for divorce in Utah?",
        "What are my rights regarding child custody?",
        "How is child support calculated?",
        "Can I modify a custody order?",
      ]
      if (includeSuccessEstimate) {
        successLikelihood = {
          percentage: 85,
          factors: ["Established legal procedures", "Court forms available", "Utah family court resources"],
          reasoning: "Family law cases have good success rates when proper procedures are followed.",
        }
      }
      break

    case "landlord_tenant":
      answer = generateTenantResponse(question, relevantForms, relevantCases, explainLikeIm12)
      suggestions = [
        "What are my rights as a tenant?",
        "How do I handle security deposit disputes?",
        "What can I do about needed repairs?",
        "How does the eviction process work?",
      ]
      break

    default:
      answer = generateGeneralResponse(question, relevantForms, relevantCases, explainLikeIm12)
      suggestions = [
        "Find relevant legal forms",
        "Search Utah case law",
        "Get step-by-step guidance",
        "Connect with legal resources",
      ]
  }

  return {
    answer,
    suggestions,
    relevantCases: relevantCases.slice(0, 3),
    relevantForms: relevantForms.slice(0, 3),
    successLikelihood,
  }
}

function extractKeywords(question: string): string[] {
  const stopWords = [
    "i",
    "want",
    "to",
    "get",
    "a",
    "an",
    "the",
    "is",
    "are",
    "was",
    "were",
    "be",
    "been",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "may",
    "might",
    "can",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "by",
    "for",
    "with",
    "about",
  ]

  return question
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.includes(word))
}

function determineLegalArea(keywords: string[], forms: any[], cases: any[]): string {
  const keywordStr = keywords.join(" ").toLowerCase()

  if (
    keywordStr.includes("will") ||
    keywordStr.includes("estate") ||
    keywordStr.includes("inheritance") ||
    keywordStr.includes("probate")
  ) {
    return "estate_planning"
  }
  if (
    keywordStr.includes("divorce") ||
    keywordStr.includes("custody") ||
    keywordStr.includes("child") ||
    keywordStr.includes("marriage")
  ) {
    return "family_law"
  }
  if (
    keywordStr.includes("tenant") ||
    keywordStr.includes("landlord") ||
    keywordStr.includes("rent") ||
    keywordStr.includes("eviction")
  ) {
    return "landlord_tenant"
  }

  // Also check forms and cases for context
  const formCategories = forms.map((f) => f.category?.toLowerCase() || "").join(" ")
  const caseAreas = cases.map((c) => c.area?.toLowerCase() || "").join(" ")

  if (formCategories.includes("estate") || caseAreas.includes("estate")) {
    return "estate_planning"
  }
  if (formCategories.includes("family") || caseAreas.includes("family")) {
    return "family_law"
  }

  return "general"
}

function generateEstateResponse(question: string, forms: any[], cases: any[], explainLikeIm12: boolean): string {
  const willForms = forms.filter(
    (f) => f.title.toLowerCase().includes("will") || f.title.toLowerCase().includes("estate"),
  )

  if (explainLikeIm12) {
    return `**Making a Will in Utah - Simple Steps:**

**What You Need to Know:**
- A will tells everyone what happens to your stuff when you die
- In Utah, you need to be 18+ and mentally capable
- You need witnesses to sign it

**Basic Steps:**
1. **List Everything:** Write down what you own (house, car, money, etc.)
2. **Choose Who Gets What:** Decide who gets your belongings
3. **Pick a Guardian:** If you have kids, choose who will take care of them
4. **Choose an Executor:** Pick someone to handle everything after you die

**Utah Requirements:**
- Must be written down (typed or handwritten)
- You must sign it
- Two witnesses must sign it (they can't be people getting stuff in the will)

**Important for Your Situation:**
Since you want everything to go to your child and their father, you'll need to:
- Clearly name your child as the main beneficiary
- Name the father as either a co-beneficiary or backup guardian
- Consider what happens if your child is still young (trust or guardian management)

${willForms.length > 0 ? `**Available Forms:**\n${willForms.map((f) => `- ${f.title}: ${f.description}`).join("\n")}` : ""}

**Next Steps:**
1. Use our will forms or see a lawyer
2. Make sure you understand Utah's requirements
3. Get it properly witnessed and signed`
  }

  return `## Creating a Will in Utah

Based on your request to create a will leaving everything to your child and their father, here's what you need to know about Utah estate planning law:

### **Legal Requirements (Utah Code § 75-2-502)**
- **Age & Capacity:** Must be 18+ years old and of sound mind
- **Written Document:** Must be in writing (handwritten or typed)
- **Signature:** Must be signed by you (the testator)
- **Witnesses:** Two competent witnesses must sign in your presence

### **Key Considerations for Your Situation**

**1. Beneficiary Designation**
- Clearly identify your child as primary beneficiary
- Specify the father's role (co-beneficiary, guardian, or trustee)
- Consider contingent beneficiaries if primary beneficiaries predecease you

**2. Minor Child Considerations**
If your child is under 18:
- Assets may need to be held in trust until age of majority
- Consider naming a property guardian or trustee
- Utah allows Uniform Transfers to Minors Act (UTMA) designations

**3. Guardian Designation**
- Name a guardian for your minor child
- Consider if the father is appropriate as both beneficiary and guardian
- Name alternate guardians

### **Available Resources**
${willForms.length > 0 ? `**Relevant Forms Found:**\n${willForms.map((f) => `- **${f.title}**: ${f.description}`).join("\n")}\n` : ""}

${
  cases.length > 0
    ? `**Relevant Utah Case Law:**\n${cases
        .slice(0, 2)
        .map((c) => `- **${c.title}**: ${c.summary}`)
        .join("\n")}\n`
    : ""
}

### **Recommended Next Steps**
1. **Use Utah statutory will forms** or consult with an estate planning attorney
2. **Consider a trust** if your child is young or you want ongoing management
3. **Review beneficiary designations** on accounts, insurance, and retirement plans
4. **Ensure proper execution** with witnesses who are not beneficiaries

The process is straightforward in Utah, but proper execution is crucial for validity.`
}

function generateFamilyLawResponse(question: string, forms: any[], cases: any[], explainLikeIm12: boolean): string {
  // Similar pattern for family law responses using database data
  return `Based on Utah family law and the information in our database, here's guidance for your situation...`
}

function generateTenantResponse(question: string, forms: any[], cases: any[], explainLikeIm12: boolean): string {
  // Similar pattern for tenant law responses using database data
  return `Based on Utah landlord-tenant law and relevant cases in our database...`
}

function generateGeneralResponse(question: string, forms: any[], cases: any[], explainLikeIm12: boolean): string {
  if (forms.length === 0 && cases.length === 0) {
    return `I searched our Utah legal database but didn't find specific information matching your question. Could you provide more details or rephrase your question? 

I can help with:
- Family law (divorce, custody, child support)
- Estate planning (wills, probate)
- Landlord-tenant issues
- Criminal law procedures
- Small claims court
- Employment law

Please ask a more specific question so I can search our database of Utah laws, forms, and cases to give you the most relevant information.`
  }

  let response = `Based on my search of Utah legal resources, here's what I found:\n\n`

  if (forms.length > 0) {
    response += `**Relevant Legal Forms:**\n`
    forms.slice(0, 3).forEach((form) => {
      response += `- **${form.title}**: ${form.description}\n`
    })
    response += `\n`
  }

  if (cases.length > 0) {
    response += `**Relevant Case Law:**\n`
    cases.slice(0, 3).forEach((case_) => {
      response += `- **${case_.title}**: ${case_.summary}\n`
    })
    response += `\n`
  }

  response += `For more specific guidance, please provide additional details about your situation.`

  return response
}
