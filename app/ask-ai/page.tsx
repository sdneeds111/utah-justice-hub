"use client"

import { Suspense } from "react"
import { AIChat } from "@/components/ai-chat"

function AskAIContent() {
  return <AIChat />
}

export default function AskAIPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          </div>
        }
      >
        <AskAIContent />
      </Suspense>
    </div>
  )
}
