import { NextResponse } from "next/server"
import { database } from "@/lib/database"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || ""
    const category = searchParams.get("category") || undefined
    const limit = searchParams.get("limit") ? Number.parseInt(searchParams.get("limit")!) : undefined

    console.log("📋 Forms API called with:", { query, category, limit })

    let result
    if (query || category) {
      result = await database.forms.search(query, {
        category,
        limit,
      })
    } else {
      result = await database.forms.getAll()
    }

    // Always ensure we have data to return
    if (!result.data || result.data.length === 0) {
      console.warn("⚠️ No forms data available, API returning empty array")
      return NextResponse.json({
        forms: [],
        total: 0,
        message: "No forms available at this time",
      })
    }

    console.log("✅ Forms API returning", result.data.length, "forms")

    return NextResponse.json({
      forms: result.data,
      total: result.data.length,
      query,
      category,
    })
  } catch (error: any) {
    console.error("❌ Forms API error:", error.message || error)

    // Return mock data as fallback to prevent UI breaking
    const { mockLegalForms } = await import("@/lib/mock-data")

    return NextResponse.json({
      forms: mockLegalForms,
      total: mockLegalForms.length,
      error: "Database temporarily unavailable, showing sample data",
      fallback: true,
    })
  }
}
