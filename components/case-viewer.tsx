"use client"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import {
  AlertTriangle,
  ExternalLink,
  Calendar,
  Building,
  Scale,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  AlertCircle,
} from "lucide-react"

interface CaseViewerProps {
  case_: any
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CaseViewer({ case_, open, onOpenChange }: CaseViewerProps) {
  if (!case_) return null

  const stillGoodLaw = case_.stillGoodLaw ||
    case_.still_good_law_data || {
      status: case_.still_good_law || "good",
      treatmentStatus: case_.treatment_status || "positive",
      explanation: case_.status_explanation,
      lastChecked: case_.last_status_check,
    }

  const getTreatmentIcon = (treatmentStatus: string) => {
    switch (treatmentStatus) {
      case "positive":
        return <ShieldCheck className="h-5 w-5 text-green-600" />
      case "caution":
        return <ShieldAlert className="h-5 w-5 text-yellow-600" />
      case "negative":
        return <ShieldX className="h-5 w-5 text-red-600" />
      default:
        return <ShieldCheck className="h-5 w-5 text-green-600" />
    }
  }

  const getTreatmentColor = (treatmentStatus: string) => {
    switch (treatmentStatus) {
      case "positive":
        return "text-green-800 bg-green-50 border-green-200"
      case "caution":
        return "text-yellow-800 bg-yellow-50 border-yellow-200"
      case "negative":
        return "text-red-800 bg-red-50 border-red-200"
      default:
        return "text-green-800 bg-green-50 border-green-200"
    }
  }

  const getTreatmentText = (treatmentStatus: string) => {
    switch (treatmentStatus) {
      case "positive":
        return "✔️ Good Law - Positive Treatment"
      case "caution":
        return "⚠️ Caution - Questioned or Limited"
      case "negative":
        return "☠️ Negative Treatment - Overturned or Criticized"
      default:
        return "✔️ Good Law - Positive Treatment"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5" />
            {case_.title}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Case Header Info */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Building className="h-4 w-4" />
              {case_.court}
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(case_.date_decided || case_.date).toLocaleDateString()}
            </div>
            <Badge variant="outline">{case_.citation}</Badge>
            <Badge variant="secondary">{case_.area || case_.legal_area}</Badge>
          </div>

          {/* Treatment Status Alert */}
          {stillGoodLaw.treatmentStatus === "negative" && (
            <Alert className="border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>⚠️ Warning:</strong> This case has negative treatment and should not be relied upon as precedent.
              </AlertDescription>
            </Alert>
          )}

          {stillGoodLaw.treatmentStatus === "caution" && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <strong>⚠️ Caution:</strong> This case's precedential value has been questioned or limited.
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="treatment">Legal Status</TabsTrigger>
              <TabsTrigger value="fulltext">Full Text</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Case Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed">{case_.summary}</p>
                </CardContent>
              </Card>

              {case_.keywords && case_.keywords.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Keywords</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {case_.keywords.map((keyword: string, index: number) => (
                        <Badge key={index} variant="outline">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="treatment" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getTreatmentIcon(stillGoodLaw.treatmentStatus)}
                    Treatment Status
                  </CardTitle>
                  <CardDescription>Current legal status and precedential value of this case</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className={`p-4 rounded-lg border ${getTreatmentColor(stillGoodLaw.treatmentStatus)}`}>
                    <div className="font-semibold mb-2">{getTreatmentText(stillGoodLaw.treatmentStatus)}</div>
                    {stillGoodLaw.explanation && <p className="text-sm">{stillGoodLaw.explanation}</p>}
                    {stillGoodLaw.lastChecked && (
                      <p className="text-xs mt-2 opacity-75">
                        Last checked: {new Date(stillGoodLaw.lastChecked).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  {/* Citing Cases Section */}
                  {case_.citing_cases && case_.citing_cases.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">How Other Cases Have Treated This Decision:</h4>
                      <div className="space-y-2">
                        {case_.citing_cases.map((citation: any, index: number) => (
                          <div key={index} className="p-3 bg-gray-50 rounded border">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-sm">
                                  {citation.citing_case?.title || "Unknown Case"}
                                </div>
                                <div className="text-xs text-gray-600">
                                  {citation.citing_case?.citation} • {citation.page_reference}
                                </div>
                              </div>
                              <Badge
                                variant={
                                  citation.treatment === "overturned"
                                    ? "destructive"
                                    : citation.treatment === "questioned"
                                      ? "secondary"
                                      : "default"
                                }
                                className="text-xs"
                              >
                                {citation.treatment}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="fulltext" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Full Text</CardTitle>
                  <CardDescription>Complete text of the court decision</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                      {case_.fullText || case_.full_text || case_.summary}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <Separator />

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Case ID: {case_.id} • Citation: {case_.citation}
            </div>
            <Button variant="outline" size="sm" onClick={() => window.open(`/caselaw/${case_.id}`, "_blank")}>
              <ExternalLink className="h-4 w-4 mr-2" />
              View in Case Law Database
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
