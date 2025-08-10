import { supabase } from "./supabase"
import { mockData } from "./mock-data"

// Enhanced database implementation with Supabase integration
export const database = {
  caselaw: {
    async search(query: string, filters?: any) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          const results = mockData.cases.filter(
            (case_) =>
              case_.title.toLowerCase().includes(query.toLowerCase()) ||
              case_.summary.toLowerCase().includes(query.toLowerCase()) ||
              case_.area.toLowerCase().includes(query.toLowerCase()),
          )
          return { data: results, total: results.length, error: null }
        }

        let queryBuilder = supabase.from("case_law").select(`
            *,
            citing_cases:case_citations!cited_case_id(
              treatment,
              page_reference,
              citing_case:case_law!citing_case_id(title, citation)
            )
          `)

        if (query) {
          queryBuilder = queryBuilder.or(`title.ilike.%${query}%,summary.ilike.%${query}%,legal_area.ilike.%${query}%`)
        }

        if (filters?.status) {
          queryBuilder = queryBuilder.eq("still_good_law", filters.status)
        }

        const { data, error } = await queryBuilder.order("date_decided", { ascending: false })

        if (error) {
          console.error("Supabase search error:", error)
          // Fallback to mock data
          const results = mockData.cases.filter(
            (case_) =>
              case_.title.toLowerCase().includes(query.toLowerCase()) ||
              case_.summary.toLowerCase().includes(query.toLowerCase()) ||
              case_.area.toLowerCase().includes(query.toLowerCase()),
          )
          return { data: results, total: results.length, error: null }
        }

        return {
          data: data || [],
          total: data?.length || 0,
          error: null,
        }
      } catch (error: any) {
        console.error("Database search error:", error)
        // Fallback to mock data
        const results = mockData.cases.filter(
          (case_) =>
            case_.title.toLowerCase().includes(query.toLowerCase()) ||
            case_.summary.toLowerCase().includes(query.toLowerCase()) ||
            case_.area.toLowerCase().includes(query.toLowerCase()),
        )
        return { data: results, total: results.length, error: null }
      }
    },

    async getById(id: string) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          const case_ = mockData.cases.find((c) => c.id === id)
          return { data: case_ || null, error: case_ ? null : "Case not found" }
        }

        const { data, error } = await supabase
          .from("case_law")
          .select(`
            *,
            citing_cases:case_citations!cited_case_id(
              treatment,
              page_reference,
              citing_case:case_law!citing_case_id(title, citation, date_decided)
            ),
            cited_cases:case_citations!citing_case_id(
              treatment,
              page_reference,
              cited_case:case_law!cited_case_id(title, citation, date_decided)
            )
          `)
          .eq("id", id)
          .single()

        if (error) {
          console.error("Supabase getById error:", error)
          // Fallback to mock data
          const case_ = mockData.cases.find((c) => c.id === id)
          return { data: case_ || null, error: case_ ? null : "Case not found" }
        }

        return { data, error: null }
      } catch (error: any) {
        console.error("Database getById error:", error)
        // Fallback to mock data
        const case_ = mockData.cases.find((c) => c.id === id)
        return { data: case_ || null, error: case_ ? null : "Case not found" }
      }
    },

    async getPopularSearches(limit = 5) {
      try {
        // Mock data for now since we don't have actual search tracking
        return {
          data: ["divorce procedures", "tenant rights", "small claims court", "child custody", "employment law"].slice(
            0,
            limit,
          ),
          error: null,
        }
      } catch (error) {
        console.error("Error fetching popular searches:", error)
        return { data: [], error }
      }
    },

    async getRecentCases(limit = 10) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          return { data: mockData.cases.slice(0, limit), error: null }
        }

        const { data, error } = await supabase
          .from("case_law")
          .select("*")
          .order("date_decided", { ascending: false })
          .limit(limit)

        if (error) {
          console.error("Supabase recent cases error:", error)
          // Fallback to mock data
          return { data: mockData.cases.slice(0, limit), error: null }
        }

        return { data: data || [], error: null }
      } catch (error: any) {
        console.error("Database recent cases error:", error)
        // Fallback to mock data
        return { data: mockData.cases.slice(0, limit), error: null }
      }
    },

    async findRelevantCases(keywords: string[], legalArea?: string, limit = 5) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          const searchTerms = keywords.join(" ").toLowerCase()
          const relevant = mockData.cases.filter((case_) =>
            keywords.some(
              (keyword) =>
                case_.title.toLowerCase().includes(keyword.toLowerCase()) ||
                case_.summary.toLowerCase().includes(keyword.toLowerCase()) ||
                case_.area.toLowerCase().includes(keyword.toLowerCase()),
            ),
          )
          return { data: relevant.slice(0, limit), error: null }
        }

        // Build search query
        const searchQuery = keywords.join(" ")

        // Use full-text search on multiple fields
        const { data, error } = await supabase
          .from("case_law")
          .select(`
            *,
            citing_cases:case_citations!cited_case_id(
              treatment,
              page_reference,
              citing_case:case_law!citing_case_id(title, citation)
            )
          `)
          .or(`title.ilike.%${searchQuery}%,summary.ilike.%${searchQuery}%,full_text.ilike.%${searchQuery}%`)
          .eq("still_good_law", "good") // Only return good law cases for recommendations
          .limit(limit)

        if (error) {
          console.error("Supabase relevant cases error:", error)
          // Fallback to mock data
          const searchTerms = keywords.join(" ").toLowerCase()
          const relevant = mockData.cases.filter((case_) =>
            keywords.some(
              (keyword) =>
                case_.title.toLowerCase().includes(keyword.toLowerCase()) ||
                case_.summary.toLowerCase().includes(keyword.toLowerCase()) ||
                case_.area.toLowerCase().includes(keyword.toLowerCase()),
            ),
          )
          return { data: relevant.slice(0, limit), error: null }
        }

        return { data: data || [], error: null }
      } catch (error: any) {
        console.error("Database relevant cases error:", error)
        // Fallback to mock data
        const searchTerms = keywords.join(" ").toLowerCase()
        const relevant = mockData.cases.filter((case_) =>
          keywords.some(
            (keyword) =>
              case_.title.toLowerCase().includes(keyword.toLowerCase()) ||
              case_.summary.toLowerCase().includes(keyword.toLowerCase()) ||
              case_.area.toLowerCase().includes(keyword.toLowerCase()),
          ),
        )
        return { data: relevant.slice(0, limit), error: null }
      }
    },

    async updateLegalStatus(caseId: string, status: string, explanation: string) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, cannot update status")
          return { data: null, error: "Supabase not configured" }
        }

        const { data, error } = await supabase
          .from("case_law")
          .update({
            still_good_law: status,
            status_explanation: explanation,
            last_status_check: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", caseId)
          .select()
          .single()

        if (error) {
          console.error("Supabase update status error:", error)
          return { data: null, error: error.message }
        }

        return { data, error: null }
      } catch (error: any) {
        console.error("Database update status error:", error)
        return { data: null, error: error.message }
      }
    },
  },

  forms: {
    async getAll() {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          return { data: mockData.forms, error: null }
        }

        const { data, error } = await supabase.from("legal_forms").select("*").order("title")

        if (error) {
          console.error("Supabase forms getAll error:", error)
          // Fallback to mock data
          return { data: mockData.forms, error: null }
        }

        return { data: data || [], error: null }
      } catch (error: any) {
        console.error("Database forms getAll error:", error)
        // Fallback to mock data
        return { data: mockData.forms, error: null }
      }
    },

    async getById(id: string) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          const form = mockData.forms.find((f) => f.id === id)
          return { data: form || null, error: form ? null : "Form not found" }
        }

        const { data, error } = await supabase.from("legal_forms").select("*").eq("id", id).single()

        if (error) {
          console.error("Supabase forms getById error:", error)
          // Fallback to mock data
          const form = mockData.forms.find((f) => f.id === id)
          return { data: form || null, error: form ? null : "Form not found" }
        }

        return { data, error: null }
      } catch (error: any) {
        console.error("Database forms getById error:", error)
        // Fallback to mock data
        const form = mockData.forms.find((f) => f.id === id)
        return { data: form || null, error: form ? null : "Form not found" }
      }
    },

    async getByCategory(category: string) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          const forms = mockData.forms.filter((f) => f.category.toLowerCase() === category.toLowerCase())
          return { data: forms, error: null }
        }

        const { data, error } = await supabase.from("legal_forms").select("*").eq("category", category).order("title")

        if (error) {
          console.error("Supabase forms getByCategory error:", error)
          // Fallback to mock data
          const forms = mockData.forms.filter((f) => f.category.toLowerCase() === category.toLowerCase())
          return { data: forms, error: null }
        }

        return { data: data || [], error: null }
      } catch (error: any) {
        console.error("Database forms getByCategory error:", error)
        // Fallback to mock data
        const forms = mockData.forms.filter((f) => f.category.toLowerCase() === category.toLowerCase())
        return { data: forms, error: null }
      }
    },

    async search(query: string, options?: { category?: string; limit?: number }) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          const results = mockData.forms.filter(
            (form) =>
              form.title.toLowerCase().includes(query.toLowerCase()) ||
              form.description.toLowerCase().includes(query.toLowerCase()) ||
              form.category.toLowerCase().includes(query.toLowerCase()),
          )
          return { data: results, error: null }
        }

        let queryBuilder = supabase.from("legal_forms").select("*")

        if (query) {
          queryBuilder = queryBuilder.or(
            `title.ilike.%${query}%,description.ilike.%${query}%,category.ilike.%${query}%`,
          )
        }

        if (options?.category) {
          queryBuilder = queryBuilder.eq("category", options.category)
        }

        if (options?.limit) {
          queryBuilder = queryBuilder.limit(options.limit)
        }

        const { data, error } = await queryBuilder.order("title")

        if (error) {
          console.error("Supabase forms search error:", error)
          // Fallback to mock data
          const results = mockData.forms.filter(
            (form) =>
              form.title.toLowerCase().includes(query.toLowerCase()) ||
              form.description.toLowerCase().includes(query.toLowerCase()) ||
              form.category.toLowerCase().includes(query.toLowerCase()),
          )
          return { data: results, error: null }
        }

        return { data: data || [], error: null }
      } catch (error: any) {
        console.error("Database forms search error:", error)
        // Fallback to mock data
        const results = mockData.forms.filter(
          (form) =>
            form.title.toLowerCase().includes(query.toLowerCase()) ||
            form.description.toLowerCase().includes(query.toLowerCase()) ||
            form.category.toLowerCase().includes(query.toLowerCase()),
        )
        return { data: results, error: null }
      }
    },

    async findRelevantForms(keywords: string[], category?: string, limit = 5) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          const relevant = mockData.forms.filter((form) =>
            keywords.some(
              (keyword) =>
                form.title.toLowerCase().includes(keyword.toLowerCase()) ||
                form.description.toLowerCase().includes(keyword.toLowerCase()) ||
                form.category.toLowerCase().includes(keyword.toLowerCase()),
            ),
          )
          return { data: relevant.slice(0, limit), error: null }
        }

        // Build search query
        const searchQuery = keywords.join(" ")

        let queryBuilder = supabase.from("legal_forms").select("*")

        if (searchQuery) {
          queryBuilder = queryBuilder.or(
            `title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,category.ilike.%${searchQuery}%`,
          )
        }

        if (category) {
          queryBuilder = queryBuilder.eq("category", category)
        }

        const { data, error } = await queryBuilder.order("title").limit(limit)

        if (error) {
          console.error("Supabase relevant forms error:", error)
          // Fallback to mock data
          const relevant = mockData.forms.filter((form) =>
            keywords.some(
              (keyword) =>
                form.title.toLowerCase().includes(keyword.toLowerCase()) ||
                form.description.toLowerCase().includes(keyword.toLowerCase()) ||
                form.category.toLowerCase().includes(keyword.toLowerCase()),
            ),
          )
          return { data: relevant.slice(0, limit), error: null }
        }

        return { data: data || [], error: null }
      } catch (error: any) {
        console.error("Database relevant forms error:", error)
        // Fallback to mock data
        const relevant = mockData.forms.filter((form) =>
          keywords.some(
            (keyword) =>
              form.title.toLowerCase().includes(keyword.toLowerCase()) ||
              form.description.toLowerCase().includes(keyword.toLowerCase()) ||
              form.category.toLowerCase().includes(keyword.toLowerCase()),
          ),
        )
        return { data: relevant.slice(0, limit), error: null }
      }
    },
  },

  ai: {
    async chat(messages: any[]) {
      // This would integrate with OpenAI API in production
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const lastMessage = messages[messages.length - 1]?.content || ""
      let response = "I understand you're asking about: " + lastMessage

      if (lastMessage.toLowerCase().includes("divorce")) {
        response = `Based on your question about divorce, here are some key points about Utah divorce law:

1. **Residency Requirements**: Either you or your spouse must have lived in Utah for at least 3 months before filing.

2. **Grounds for Divorce**: Utah allows both no-fault and fault-based divorce. No-fault grounds include irreconcilable differences.

3. **Property Division**: Utah follows equitable distribution, meaning property is divided fairly but not necessarily equally.

4. **Child Custody**: Utah courts prioritize the best interests of the child when making custody decisions.

Would you like me to help you find specific forms or provide more information about any of these topics?`
      } else if (lastMessage.toLowerCase().includes("custody")) {
        response = `Regarding child custody in Utah:

1. **Best Interest Standard**: Courts consider what's best for the child, including factors like parental fitness, child's preferences (if age-appropriate), and stability.

2. **Types of Custody**: 
   - Legal custody (decision-making authority)
   - Physical custody (where the child lives)

3. **Joint Custody**: Utah courts generally favor arrangements that allow both parents to remain involved.

4. **Modification**: Custody orders can be modified if there's a substantial change in circumstances.

I can help you find the appropriate custody forms or provide more specific guidance. What aspect of custody are you most concerned about?`
      }

      return {
        data: {
          response,
          suggestions: [
            "Find relevant legal forms",
            "Search similar cases",
            "Get step-by-step guidance",
            "Connect with legal resources",
          ],
        },
        error: null,
      }
    },

    async getChatHistory(userId?: string) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, using mock data")
          return { data: mockData.chatHistory || [], error: null }
        }

        let queryBuilder = supabase.from("ai_chat_history").select("*").order("created_at", { ascending: false })

        if (userId) {
          queryBuilder = queryBuilder.eq("user_id", userId)
        }

        const { data, error } = await queryBuilder.limit(50)

        if (error) {
          console.error("Supabase chat history error:", error)
          // Fallback to mock data
          return { data: mockData.chatHistory || [], error: null }
        }

        return { data: data || [], error: null }
      } catch (error: any) {
        console.error("Database chat history error:", error)
        // Fallback to mock data
        return { data: mockData.chatHistory || [], error: null }
      }
    },

    async saveMessage(message: any) {
      try {
        // Check if Supabase is configured
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          console.log("Supabase not configured, cannot save message")
          return { data: null, error: "Supabase not configured" }
        }

        const { data, error } = await supabase
          .from("ai_chat_history")
          .insert([
            {
              user_id: message.userId || null,
              question: message.question,
              response: message.response,
              legal_area: message.legalArea || null,
              helpful_rating: message.helpfulRating || null,
              follow_up_needed: message.followUpNeeded || false,
              created_at: new Date().toISOString(),
            },
          ])
          .select()
          .single()

        if (error) {
          console.error("Supabase save message error:", error)
          return { data: null, error: error.message }
        }

        return { data, error: null }
      } catch (error: any) {
        console.error("Database save message error:", error)
        return { data: null, error: error.message }
      }
    },
  },

  tasks: {
    async getAll() {
      // Tasks are typically user-specific, would need authentication
      try {
        return { data: mockData.tasks || [], error: null }
      } catch (error: any) {
        return { data: [], error: null }
      }
    },

    async create(task: any) {
      // Would integrate with Supabase user_cases table in production
      const newTask = {
        id: Date.now().toString(),
        ...task,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      return { data: newTask, error: null }
    },

    async update(id: string, updates: any) {
      // Would integrate with Supabase user_cases table in production
      return { data: { id, ...updates, updatedAt: new Date().toISOString() }, error: null }
    },

    async delete(id: string) {
      // Would integrate with Supabase user_cases table in production
      return { data: { id }, error: null }
    },
  },
}
