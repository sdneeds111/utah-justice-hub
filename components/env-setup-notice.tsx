"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle } from "lucide-react"

export function EnvSetupNotice() {
  // Check if we're in development and missing environment variables
  const isDev = process.env.NODE_ENV === "development"
  const hasSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const hasSupabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!isDev || (hasSupabaseUrl && hasSupabaseKey)) {
    return null
  }

  return (
    <Alert className="mb-6 border-orange-200 bg-orange-50">
      <AlertTriangle className="h-4 w-4 text-orange-600" />
      <AlertDescription className="text-orange-800">
        <strong>Development Notice:</strong> Some features may be limited without proper environment configuration.
        Check the README.md for setup instructions.
      </AlertDescription>
    </Alert>
  )
}
