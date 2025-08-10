"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { Scale, CheckCircle, AlertTriangle, XCircle, BookOpen, ShieldAlert, ShieldX } from "lucide-react"
import { database } from "@/lib/database"
import { CaseViewer } from "@/components/case-viewer"

interface RelevantCasesProps {
  description: string
  onCaseSelect?: (case_: any) => void
}

export function RelevantCases({ description, onCaseSelect }: RelevantCasesProps) {
  const [cases, setCases] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedCase, setSelectedCase] = useState<any>(null)
  const [showCaseViewer, setShowCaseViewer] = useState(false)

  useEffect(() => {
    if (description.trim()) {
      fetchRelevantCases()
    }
  }, [description])

  const fetchRelevantCases = async () => {
    setLoading(true)
    try {
      const keywords = description.split(" ").filter((word) => word.length > 2)
      const result = await database.caselaw.findRelevantCases(keywords)
      if (result.data) {
        setCases(result.data)
      }
    } catch (error) {
      console.error("Error fetching relevant cases:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCaseClick = (case_: any) => {
    setSelectedCase(case_)
    setShowCaseViewer(true)
    onCaseSelect?.(case_)
  }

  const getTreatmentBadge = (stillGoodLaw: any) => {
    const status = stillGoodLaw?.status || "good"
    const treatmentStatus = stillGoodLaw?.treatmentStatus || "positive"

    switch (treatmentStatus) {
      case "positive":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            ✔️ Good Law
          </Badge>
        )
      case "caution":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <AlertTriangle className="w-3 h-3 mr-1" />
            ⚠️ Caution
          </Badge>
        )
      case "negative":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            ☠️ Negative Treatment
          </Badge>
        )
      default:
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            ✔️ Good Law
          </Badge>
        )
    }
  }

  const getStatusWarning = (case_: any) => {
    const stillGoodLaw = case_.stillGoodLaw ||
      case_.still_good_law_data || { status: "good", treatmentStatus: "positive" }

    if (stillGoodLaw.treatmentStatus === "negative" || stillGoodLaw.status === "overturned") {
      return (
        <Alert className="border-red-200 bg-red-50 mb-3">
          <ShieldX className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800 text-sm">
            <strong>⚠️ Warning:</strong> This case has negative treatment and should not be relied upon as precedent.
            {stillGoodLaw.explanation && <div className="mt-1 text-xs">{stillGoodLaw.explanation}</div>}
          </AlertDescription>
        </Alert>
      )
    }

    if (
      stillGoodLaw.treatmentStatus === "caution" ||
      stillGoodLaw.status === "questioned" ||
      stillGoodLaw.status === "limited"
    ) {
      return (
        <Alert className="border-yellow-200 bg-yellow-50 mb-3">
          <ShieldAlert className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800 text-sm">
            <strong>⚠️ Caution:</strong> This case's precedential value has been questioned or limited.
            {stillGoodLaw.explanation && <div className="mt-1 text-xs">{stillGoodLaw.explanation}</div>}
          </AlertDescription>
        </Alert>
      )
    }

    return null
  }

  if (!description.trim()) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
          <Scale className="w-4 h-4 text-purple-600" />
        </div>
        <div>
          <h3 className="font-semibold">Relevant Case Law</h3>
          <p className="text-sm text-gray-600">Cases that may be relevant to your situation with treatment status</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : cases.length > 0 ? (
        <div className="space-y-4">
          {cases.map((case_) => {
            const stillGoodLaw = case_.stillGoodLaw ||
              case_.still_good_law_data || {
                status: case_.still_good_law || "good",
                treatmentStatus: case_.treatment_status || "positive",
                explanation: case_.status_explanation,
              }

            return (
              <Card key={case_.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base leading-tight mb-2">{case_.title}</CardTitle>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <span className="font-medium">{case_.citation}</span>
                        <span>•</span>
                        <span>{case_.court}</span>
                        <span>•</span>
                        <span>{new Date(case_.date_decided || case_.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {getTreatmentBadge(stillGoodLaw)}
                        <Badge variant="outline" className="text-xs">
                          {case_.area || case_.legal_area}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {getStatusWarning(case_)}
                  <CardDescription className="mb-4 text-sm line-clamp-2">{case_.summary}</CardDescription>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {case_.keywords &&
                        case_.keywords.slice(0, 2).map((keyword: string, index: number) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleCaseClick(case_)} className="text-xs">
                      <BookOpen className="w-3 h-3 mr-1" />
                      View Case
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-6 text-center">
            <Scale className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="font-medium text-gray-900 mb-2">No Relevant Cases Found</h3>
            <p className="text-sm text-gray-600">
              We couldn't find any cases directly relevant to your description. Try using different keywords or contact
              a legal professional for assistance.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Case Viewer Dialog */}
      <CaseViewer case_={selectedCase} open={showCaseViewer} onOpenChange={setShowCaseViewer} />
    </div>
  )
}
