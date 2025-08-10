import { createClient } from "@supabase/supabase-js"

// Provide fallback values for development
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export { createClient }

export type CaseLaw = {
  id: string
  title: string
  citation: string
  court: string
  date_decided: string
  summary: string
  full_text: string
  legal_area: string
  keywords: string[]
  created_at: string
  updated_at: string
}

export type LegalForm = {
  id: string
  title: string
  form_number: string
  category: string
  description: string
  file_url: string
  instructions_url: string
  legal_area: string
  required_fields: string[]
  estimated_time: number
  created_at: string
  updated_at: string
  official_form_number?: string
  is_fillable?: boolean
  tags?: string[]
}

export type UserProfile = {
  id: string
  email: string
  full_name: string
  phone?: string
  address?: string
  legal_interests: string[]
  subscription_tier: "free" | "pro" | "plus"
  created_at: string
  updated_at: string
}

export type UserCase = {
  id: string
  user_id: string
  title: string
  case_type: string
  status: "consultation" | "in_progress" | "active" | "completed" | "closed"
  description: string
  priority: "low" | "medium" | "high"
  estimated_completion?: string
  created_at: string
  updated_at: string
}

export type AIChatHistory = {
  id: string
  user_id: string
  question: string
  response: string
  legal_area?: string
  helpful_rating?: number
  follow_up_needed: boolean
  created_at: string
}
