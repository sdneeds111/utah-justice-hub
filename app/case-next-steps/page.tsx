"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  CheckCircle,
  ArrowRight,
  MessageSquare,
  FileText,
  Scale,
  ExternalLink,
  User,
  BookOpen,
  Gavel,
  ArrowLeft,
} from "lucide-react"
import { StepsCard } from "@/components/steps-card"
import { database } from "@/lib/database"

interface NextStep {
  id: string
  title: string
  description: string
  priority: "high" | "medium" | "low"
  estimatedTime: string
  status: "current" | "upcoming"
  action?: {
    type: "internal" | "external"
    url: string
    label: string
  }
}

interface RecommendedForm {
  id: string
  title: string
  description: string
  category: string
}

interface CaseData {
  caseType: string
  title: string
  description: string
  county: string
}

export default function CaseNextStepsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [nextSteps, setNextSteps] = useState<NextStep[]>([])
  const [recommendedForms, setRecommendedForms] = useState<RecommendedForm[]>([])
  const [caseData, setCaseData] = useState<CaseData | null>(null)

  const getCaseTypeKeywords = useCallback((type: string): string[] => {
    const keywordMap: Record<string, string[]> = {
      divorce: ["divorce", "dissolution", "marriage", "custody", "alimony", "property"],
      "child-custody": ["custody", "visitation", "child", "support", "parenting"],
      "child-support": ["child support", "support", "enforcement", "modification"],
      "small-claims": ["small claims", "money", "damages", "contract", "debt"],
      eviction: ["eviction", "unlawful detainer", "rent", "tenant", "landlord"],
      "name-change": ["name change", "petition", "identity", "legal name"],
      "protective-order": ["protective order", "restraining", "harassment", "domestic"],
      probate: ["probate", "will", "estate", "inheritance", "guardian"],
      bankruptcy: ["bankruptcy", "debt", "discharge", "creditor", "financial"],
    }
    return keywordMap[type] || [type]
  }, [])

  const getCaseTypeCategory = useCallback((type: string): string => {
    const categoryMap: Record<string, string> = {
      divorce: "Family Law",
      "child-custody": "Family Law",
      "child-support": "Family Law",
      "small-claims": "Civil Law",
      eviction: "Housing Law",
      "name-change": "Civil Law",
      "protective-order": "Family Law",
      probate: "Estate Law",
      bankruptcy: "Financial Law",
    }
    return categoryMap[type] || "General"
  }, [])

  const generateNextSteps = useCallback((type: string): NextStep[] => {
    const stepTemplates: Record<string, NextStep[]> = {
      "child-support": [
        {
          id: "1",
          title: "Gather Financial Documents",
          description: "Collect pay stubs, tax returns, and employment records for both parents",
          priority: "high",
          estimatedTime: "1-2 weeks",
          status: "current",
        },
        {
          id: "2",
          title: "File Child Support Petition",
          description: "Complete and file the child support petition with the court",
          priority: "high",
          estimatedTime: "1-2 days",
          status: "upcoming",
          action: {
            type: "internal",
            url: "/forms-resources?category=Family%20Law",
            label: "Get Child Support Forms",
          },
        },
        {
          id: "3",
          title: "Serve Papers to Other Parent",
          description: "Legally serve child support papers to the other parent",
          priority: "high",
          estimatedTime: "1 week",
          status: "upcoming",
        },
        {
          id: "4",
          title: "Attend Court Hearing",
          description: "Appear in court for child support determination",
          priority: "medium",
          estimatedTime: "4-8 weeks",
          status: "upcoming",
        },
      ],
      divorce: [
        {
          id: "1",
          title: "Gather Required Documents",
          description: "Collect marriage certificate, financial records, and property documentation",
          priority: "high",
          estimatedTime: "1-2 weeks",
          status: "current",
        },
        {
          id: "2",
          title: "File Divorce Petition",
          description: "Complete and file the divorce petition with the court",
          priority: "high",
          estimatedTime: "1-2 days",
          status: "upcoming",
          action: {
            type: "internal",
            url: "/forms-resources?category=Family%20Law",
            label: "Get Divorce Forms",
          },
        },
        {
          id: "3",
          title: "Serve Papers to Spouse",
          description: "Legally serve divorce papers to your spouse",
          priority: "high",
          estimatedTime: "1 week",
          status: "upcoming",
        },
        {
          id: "4",
          title: "Attend Court Hearing",
          description: "Appear in court for final divorce decree",
          priority: "medium",
          estimatedTime: "3-6 months",
          status: "upcoming",
        },
      ],
      "small-claims": [
        {
          id: "1",
          title: "Calculate Your Damages",
          description: "Document all financial losses and gather evidence",
          priority: "high",
          estimatedTime: "2-3 days",
          status: "current",
        },
        {
          id: "2",
          title: "File Small Claims Case",
          description: "Submit your small claims petition to the court",
          priority: "high",
          estimatedTime: "1 day",
          status: "upcoming",
          action: {
            type: "internal",
            url: "/forms-resources?category=Civil%20Law",
            label: "Get Small Claims Forms",
          },
        },
        {
          id: "3",
          title: "Serve the Defendant",
          description: "Legally notify the other party about the lawsuit",
          priority: "high",
          estimatedTime: "1-2 weeks",
          status: "upcoming",
        },
        {
          id: "4",
          title: "Prepare for Trial",
          description: "Organize evidence and prepare your case presentation",
          priority: "medium",
          estimatedTime: "2-4 weeks",
          status: "upcoming",
        },
      ],
      eviction: [
        {
          id: "1",
          title: "Review Eviction Notice",
          description: "Carefully read the notice and understand the allegations",
          priority: "high",
          estimatedTime: "1 day",
          status: "current",
        },
        {
          id: "2",
          title: "File Response (if applicable)",
          description: "Submit your response to contest the eviction if you have grounds",
          priority: "high",
          estimatedTime: "3-5 days",
          status: "upcoming",
          action: {
            type: "internal",
            url: "/forms-resources?category=Housing%20Law",
            label: "Get Response Forms",
          },
        },
        {
          id: "3",
          title: "Gather Evidence",
          description: "Collect rent receipts, photos, and communication records",
          priority: "medium",
          estimatedTime: "1 week",
          status: "upcoming",
        },
        {
          id: "4",
          title: "Attend Court Hearing",
          description: "Present your case at the eviction hearing",
          priority: "high",
          estimatedTime: "2-3 weeks",
          status: "upcoming",
        },
      ],
    }

    return (
      stepTemplates[type] || [
        {
          id: "1",
          title: "Research Your Legal Issue",
          description: "Learn about the laws and procedures related to your case",
          priority: "high",
          estimatedTime: "1-2 days",
          status: "current",
        },
        {
          id: "2",
          title: "Gather Documentation",
          description: "Collect all relevant documents and evidence",
          priority: "high",
          estimatedTime: "1 week",
          status: "upcoming",
        },
        {
          id: "3",
          title: "Consult Legal Resources",
          description: "Use our AI assistant or consult with legal aid",
          priority: "medium",
          estimatedTime: "2-3 days",
          status: "upcoming",
          action: {
            type: "internal",
            url: "/ask-ai",
            label: "Ask AI Assistant",
          },
        },
      ]
    )
  }, [])

  const fetchRecommendedForms = useCallback(
    async (type: string) => {
      try {
        const keywords = getCaseTypeKeywords(type)
        const category = getCaseTypeCategory(type)

        // Try to get forms from database first
        const result = await database.forms.search("", { category, limit: 5 })
        if (result.data && result.data.length > 0) {
          setRecommendedForms(result.data)
          return
        }

        // Fallback to mock data based on case type
        const mockForms: Record<string, RecommendedForm[]> = {
          "child-support": [
            {
              id: "child-support-petition",
              title: "Petition for Child Support",
              description: "Initial petition to establish or modify child support",
              category: "Family Law",
            },
            {
              id: "financial-declaration",
              title: "Financial Declaration",
              description: "Statement of income, expenses, and assets",
              category: "Family Law",
            },
          ],
          divorce: [
            {
              id: "divorce-petition",
              title: "Petition for Divorce",
              description: "Initial petition to start divorce proceedings",
              category: "Family Law",
            },
            {
              id: "financial-declaration",
              title: "Financial Declaration",
              description: "Statement of income, expenses, and assets",
              category: "Family Law",
            },
          ],
          "small-claims": [
            {
              id: "small-claims-petition",
              title: "Small Claims Petition",
              description: "Form to file a small claims case",
              category: "Civil Law",
            },
          ],
          eviction: [
            {
              id: "eviction-response",
              title: "Answer to Eviction",
              description: "Response form for eviction proceedings",
              category: "Housing Law",
            },
          ],
        }

        setRecommendedForms(mockForms[type] || [])
      } catch (error) {
        console.error("Error fetching recommended forms:", error)
        setRecommendedForms([])
      }
    },
    [getCaseTypeKeywords, getCaseTypeCategory],
  )

  useEffect(() => {
    const initializePage = async () => {
      const caseType = searchParams.get("caseType")
      const title = searchParams.get("title")
      const description = searchParams.get("description")
      const county = searchParams.get("county")

      if (!caseType) {
        router.push("/begin-case")
        return
      }

      const data: CaseData = {
        caseType,
        title: title || "",
        description: description || "",
        county: county || "",
      }

      setCaseData(data)
      setLoading(true)

      try {
        const steps = generateNextSteps(caseType)
        setNextSteps(steps)

        await fetchRecommendedForms(caseType)
      } catch (error) {
        console.error("Error initializing page:", error)
      } finally {
        setLoading(false)
      }
    }

    initializePage()
  }, [searchParams, router, generateNextSteps, fetchRecommendedForms])

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getCaseTypeDisplayName = (type: string) => {
    const displayNames: Record<string, string> = {
      "child-support": "Child Support",
      "child-custody": "Child Custody",
      "small-claims": "Small Claims",
      "protective-order": "Protective Order",
      "name-change": "Name Change",
    }
    return displayNames[type] || type.charAt(0).toUpperCase() + type.slice(1)
  }

  if (loading || !caseData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3 mb-8"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => router.push("/")} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Button>
              <div className="flex items-center gap-2">
                <Gavel className="w-6 h-6 text-indigo-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Your Next Steps</h1>
                  <p className="text-sm text-gray-600">Case created successfully - here's what to do next</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Success Alert */}
        <Alert className="mb-8 border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <strong>Case Created Successfully!</strong> Your {getCaseTypeDisplayName(caseData.caseType)} case has been
            registered and we've prepared a personalized action plan for you.
          </AlertDescription>
        </Alert>

        {/* Case Summary */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Case Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Case Type</label>
                <p className="text-lg font-semibold">{getCaseTypeDisplayName(caseData.caseType)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">County</label>
                <p className="text-lg">{caseData.county.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())}</p>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Case Title</label>
              <p className="text-lg">{caseData.title}</p>
            </div>
            {caseData.description && (
              <div>
                <label className="text-sm font-medium text-gray-500">Description</label>
                <p className="text-gray-700">{caseData.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Next Steps */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Your Personalized Action Plan</h2>
          <StepsCard title="Next Steps" steps={nextSteps} />
        </div>

        {/* Priority Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <MessageSquare className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
              <CardTitle>Get AI Guidance</CardTitle>
              <CardDescription>Ask specific questions about your case and get instant legal guidance</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => router.push(`/ask-ai?context=${encodeURIComponent(caseData.title)}`)}
                className="w-full"
              >
                Ask AI Assistant
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <FileText className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <CardTitle>Find Forms</CardTitle>
              <CardDescription>Access the legal forms you need for your specific case type</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push("/forms-resources")} variant="outline" className="w-full">
                Browse Forms
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardHeader>
              <Scale className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <CardTitle>Research Case Law</CardTitle>
              <CardDescription>Find relevant Utah court decisions related to your legal issue</CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() =>
                  router.push(`/caselaw?q=${encodeURIComponent(getCaseTypeKeywords(caseData.caseType).join(" "))}`)
                }
                variant="outline"
                className="w-full"
              >
                Search Cases
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recommended Forms */}
        {recommendedForms.length > 0 && (
          <Card className="mb-8 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Recommended Forms for Your Case
              </CardTitle>
              <CardDescription>
                These forms are commonly needed for {getCaseTypeDisplayName(caseData.caseType)} cases
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendedForms.map((form) => (
                  <div
                    key={form.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <h4 className="font-medium">{form.title}</h4>
                      <p className="text-sm text-gray-600">{form.description}</p>
                      <Badge variant="outline" className="mt-1">
                        {form.category}
                      </Badge>
                    </div>
                    <Button onClick={() => router.push(`/forms/${form.id}`)} size="sm">
                      View Form
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Additional Resources */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Additional Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a
                href="https://www.utcourts.gov/selfhelp/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <h4 className="font-medium">Utah Courts Self-Help</h4>
                  <p className="text-sm text-gray-600">Official court resources and guides</p>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
              <a
                href="https://www.utahlegalaid.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div>
                  <h4 className="font-medium">Utah Legal Aid Society</h4>
                  <p className="text-sm text-gray-600">Free legal assistance for qualifying individuals</p>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={() => router.push("/begin-case")}>
            Start Another Case
          </Button>
          <Button onClick={() => router.push("/my-portal")}>
            Go to My Portal
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  )
}
