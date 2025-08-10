import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { supabase } from "@/lib/supabase"

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages format" }, { status: 400 })
    }

    const lastMessage = messages[messages.length - 1]
    const userQuery = lastMessage?.content || ""

    // Search for relevant legal forms and cases
    let contextInfo = ""
    const sources: Array<{ title: string; type: string; url?: string }> = []

    try {
      // Search for relevant forms
      const { data: forms } = await supabase
        .from("legal_forms")
        .select("title, description, category, form_number")
        .or(`title.ilike.%${userQuery}%,description.ilike.%${userQuery}%,category.ilike.%${userQuery}%`)
        .limit(3)

      if (forms && forms.length > 0) {
        contextInfo += "\n\nRelevant Utah Legal Forms:\n"
        forms.forEach((form) => {
          contextInfo += `- ${form.title} (${form.form_number}): ${form.description}\n`
          sources.push({
            title: form.title,
            type: "form",
            url: `/forms/${form.form_number}`,
          })
        })
      }

      // Search for relevant case law
      const { data: cases } = await supabase
        .from("case_law")
        .select("title, citation, summary, court")
        .or(`title.ilike.%${userQuery}%,summary.ilike.%${userQuery}%`)
        .limit(2)

      if (cases && cases.length > 0) {
        contextInfo += "\n\nRelevant Utah Case Law:\n"
        cases.forEach((case_item) => {
          contextInfo += `- ${case_item.title} (${case_item.citation}): ${case_item.summary}\n`
          sources.push({
            title: `${case_item.title} (${case_item.citation})`,
            type: "case",
            url: `/caselaw/${case_item.citation}`,
          })
        })
      }
    } catch (dbError) {
      console.log("Database search error (continuing without context):", dbError)
    }

    const systemPrompt = `You are a helpful AI assistant for Utah Justice Hub, specializing in Utah state law and legal procedures. You help users understand legal processes, find appropriate forms, and navigate the Utah legal system.

Key guidelines:
- Always specify that you provide general information, not legal advice
- Recommend consulting with an attorney for complex matters
- Focus on Utah state law and procedures
- Be helpful but emphasize the importance of professional legal counsel
- If you reference forms or cases, mention they can be found on the Utah Justice Hub platform

${contextInfo ? `Here is relevant information from the Utah Justice Hub database:${contextInfo}` : ""}

Respond in a helpful, professional tone while being clear about the limitations of AI assistance in legal matters.`

    const result = await generateText({
      model: openai("gpt-4o"),
      system: systemPrompt,
      messages: messages.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
    })

    return NextResponse.json({
      content: result.text,
      sources: sources.length > 0 ? sources : undefined,
    })
  } catch (error) {
    console.error("Chat API error:", error)
    return NextResponse.json(
      {
        error: "Failed to process request",
        content: "I apologize, but I'm experiencing technical difficulties. Please try again in a moment.",
      },
      { status: 500 },
    )
  }
}
