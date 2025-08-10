"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  ArrowLeft,
  FileText,
  ExternalLink,
  Shield,
  Clock,
  User,
  Bot,
  Sparkles,
  CheckCircle,
  AlertCircle,
  HelpCircle,
} from "lucide-react"
import { database, type LegalForm } from "@/lib/database"
import { useAuth } from "@/hooks/useAuth"

const UTAH_COUNTIES = [
  "Beaver",
  "Box Elder",
  "Cache",
  "Carbon",
  "Daggett",
  "Davis",
  "Duchesne",
  "Emery",
  "Garfield",
  "Grand",
  "Iron",
  "Juab",
  "Kane",
  "Millard",
  "Morgan",
  "Piute",
  "Rich",
  "Salt Lake",
  "San Juan",
  "Sanpete",
  "Sevier",
  "Summit",
  "Tooele",
  "Uintah",
  "Utah",
  "Wasatch",
  "Washington",
  "Wayne",
  "Weber",
]

const JUDICIAL_DISTRICTS = [
  "First District",
  "Second District",
  "Third District",
  "Fourth District",
  "Fifth District",
  "Sixth District",
  "Seventh District",
  "Eighth District",
]

interface FormData {
  [key: string]: string | boolean
}

export default function FormPreviewPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuth()
  const formId = params.id as string

  const [form, setForm] = useState<LegalForm | null>(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState<FormData>({})
  const [aiQuestions, setAiQuestions] = useState<Array<{ question: string; field: string; answered: boolean }>>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [aiAnswer, setAiAnswer] = useState("")
  const [isAiProcessing, setIsAiProcessing] = useState(false)

  useEffect(() => {
    const fetchForm = async () => {
      setLoading(true)
      try {
        console.log("🔍 Fetching form with ID:", formId)
        const { data, error } = await database.forms.getById(formId)

        if (error) {
          console.error("❌ Error fetching form:", error)
          router.push("/forms-resources")
          return
        }

        if (!data) {
          console.error("❌ Form not found:", formId)
          router.push("/forms-resources")
          return
        }

        console.log("✅ Form fetched successfully:", data.title)
        setForm(data)
        generateAiQuestions(data)
      } catch (error) {
        console.error("❌ Unexpected error fetching form:", error)
        router.push("/forms-resources")
      } finally {
        setLoading(false)
      }
    }

    if (formId) {
      fetchForm()
    }
  }, [formId, router])

  const generateAiQuestions = (form: LegalForm) => {
    const questions = [
      { question: "What is your full legal name?", field: "name", answered: false },
      { question: "What is your current address?", field: "address", answered: false },
      { question: "What city, state, and ZIP code do you live in?", field: "city_state_zip", answered: false },
      { question: "What is your phone number?", field: "phone", answered: false },
      { question: "What is your email address?", field: "email", answered: false },
      { question: "Are you the petitioner or respondent in this case?", field: "party_type", answered: false },
      {
        question: "Are you representing yourself or do you have an attorney?",
        field: "representation",
        answered: false,
      },
      { question: "Which judicial district is handling your case?", field: "judicial_district", answered: false },
      { question: "Which Utah county is your case in?", field: "county", answered: false },
      { question: "What is the address of the courthouse?", field: "court_address", answered: false },
      {
        question: "What type of case is this? (Marriage, Children, or Parentage)",
        field: "case_type",
        answered: false,
      },
      { question: "What is the name of the petitioner?", field: "petitioner_name", answered: false },
      { question: "What is the name of the respondent?", field: "respondent_name", answered: false },
      { question: "What motion are you filing? (e.g., Modify Child Custody)", field: "motion_title", answered: false },
      { question: "Do you want to request a hearing?", field: "hearing_requested", answered: false },
    ]
    setAiQuestions(questions)
  }

  const handleFieldChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAiAnswer = async () => {
    if (!aiAnswer.trim()) return

    setIsAiProcessing(true)
    const currentQuestion = aiQuestions[currentQuestionIndex]

    // Simulate AI processing
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Update form data with AI answer
    handleFieldChange(currentQuestion.field, aiAnswer)

    // Mark question as answered
    setAiQuestions((prev) => prev.map((q, index) => (index === currentQuestionIndex ? { ...q, answered: true } : q)))

    // Move to next question
    if (currentQuestionIndex < aiQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1)
    }

    setAiAnswer("")
    setIsAiProcessing(false)
  }

  const renderClickableForm = () => (
    <div className="bg-white border-2 border-gray-800 p-8 font-mono text-sm leading-relaxed">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="text-lg font-bold mb-2">OFFICIAL UTAH STATE COURT FORM</div>
        <div className="text-base font-bold">{form?.title?.toUpperCase()}</div>
        <div className="text-sm text-gray-600 mt-1">
          Form {form?.official_form_number || form?.form_number || "N/A"}
        </div>
      </div>

      {/* Contact Information */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-3">
          <span className="w-16">Name</span>
          <div className="flex-1 relative">
            <Input
              value={(formData.name as string) || ""}
              onChange={(e) => handleFieldChange("name", e.target.value)}
              className="border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
              placeholder="Click to enter your name"
            />
          </div>
          <span className="w-20">Address</span>
          <div className="flex-1 relative">
            <Input
              value={(formData.address as string) || ""}
              onChange={(e) => handleFieldChange("address", e.target.value)}
              className="border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
              placeholder="Click to enter address"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 mb-3">
          <div className="flex-1 relative">
            <Input
              value={(formData.city_state_zip as string) || ""}
              onChange={(e) => handleFieldChange("city_state_zip", e.target.value)}
              className="border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
              placeholder="City, State, Zip"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 mb-3">
          <span className="w-16">Phone</span>
          <div className="flex-1 relative">
            <Input
              value={(formData.phone as string) || ""}
              onChange={(e) => handleFieldChange("phone", e.target.value)}
              className="border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
              placeholder="Click to enter phone"
            />
          </div>
          <span className="w-16">Email</span>
          <div className="flex-1 relative">
            <Input
              value={(formData.email as string) || ""}
              onChange={(e) => handleFieldChange("email", e.target.value)}
              className="border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
              placeholder="Click to enter email"
            />
          </div>
        </div>
      </div>

      {/* Party Representation */}
      <div className="mb-6">
        <div className="mb-3">
          <span>I am </span>
          <label className="inline-flex items-center mr-4">
            <Checkbox
              checked={formData.party_type === "petitioner"}
              onCheckedChange={(checked) => handleFieldChange("party_type", checked ? "petitioner" : "")}
              className="mr-1"
            />
            <span>Petitioner</span>
          </label>
          <label className="inline-flex items-center mr-4">
            <Checkbox
              checked={formData.party_type === "respondent"}
              onCheckedChange={(checked) => handleFieldChange("party_type", checked ? "respondent" : "")}
              className="mr-1"
            />
            <span>Respondent</span>
          </label>
          <span className="ml-8">(Utah Bar #: </span>
          <Input
            value={(formData.utah_bar as string) || ""}
            onChange={(e) => handleFieldChange("utah_bar", e.target.value)}
            className="inline-block w-20 border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
          />
          <span>)</span>
        </div>

        <div className="mb-3">
          <label className="inline-flex items-center mr-4">
            <Checkbox
              checked={formData.representation === "petitioner_attorney"}
              onCheckedChange={(checked) => handleFieldChange("representation", checked ? "petitioner_attorney" : "")}
              className="mr-1"
            />
            <span>Petitioner's Attorney</span>
          </label>
          <label className="inline-flex items-center mr-4">
            <Checkbox
              checked={formData.representation === "respondent_attorney"}
              onCheckedChange={(checked) => handleFieldChange("representation", checked ? "respondent_attorney" : "")}
              className="mr-1"
            />
            <span>Respondent's Attorney</span>
          </label>
          <span className="ml-8">(Utah Bar #: </span>
          <Input
            value={(formData.utah_bar_2 as string) || ""}
            onChange={(e) => handleFieldChange("utah_bar_2", e.target.value)}
            className="inline-block w-20 border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
          />
          <span>)</span>
        </div>

        <div className="mb-3">
          <label className="inline-flex items-center mr-4">
            <Checkbox
              checked={formData.representation === "petitioner_paralegal"}
              onCheckedChange={(checked) => handleFieldChange("representation", checked ? "petitioner_paralegal" : "")}
              className="mr-1"
            />
            <span>Petitioner's Licensed Paralegal Practitioner</span>
          </label>
          <label className="inline-flex items-center">
            <Checkbox
              checked={formData.representation === "respondent_paralegal"}
              onCheckedChange={(checked) => handleFieldChange("representation", checked ? "respondent_paralegal" : "")}
              className="mr-1"
            />
            <span>Respondent's Licensed Paralegal Practitioner</span>
          </label>
        </div>
      </div>

      {/* Court Information */}
      <div className="text-center mb-6">
        <div className="text-lg font-bold mb-4">In the District Court of Utah</div>
        <div className="flex items-center justify-center gap-4 mb-3">
          <Input
            value={(formData.judicial_district as string) || ""}
            onChange={(e) => handleFieldChange("judicial_district", e.target.value)}
            className="w-40 border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6 text-center"
            placeholder="Judicial District"
          />
          <span>Judicial District</span>
          <Input
            value={(formData.county as string) || ""}
            onChange={(e) => handleFieldChange("county", e.target.value)}
            className="w-32 border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6 text-center"
            placeholder="County"
          />
          <span>County</span>
        </div>
        <div className="flex items-center justify-center gap-2 mb-6">
          <span>Court Address</span>
          <Input
            value={(formData.court_address as string) || ""}
            onChange={(e) => handleFieldChange("court_address", e.target.value)}
            className="flex-1 max-w-md border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
            placeholder="Click to enter court address"
          />
        </div>
      </div>

      {/* Case Matter */}
      <div className="mb-6">
        <div className="mb-4">
          <div className="font-bold mb-2">In the Matter of (select one)</div>
          <div className="space-y-2">
            <label className="flex items-start">
              <Checkbox
                checked={formData.case_type === "marriage"}
                onCheckedChange={(checked) => handleFieldChange("case_type", checked ? "marriage" : "")}
                className="mr-2 mt-1"
              />
              <span>
                the Marriage of (for a divorce with or without children, annulment, separate maintenance, or temporary
                separation case)
              </span>
            </label>
            <label className="flex items-start">
              <Checkbox
                checked={formData.case_type === "children"}
                onCheckedChange={(checked) => handleFieldChange("case_type", checked ? "children" : "")}
                className="mr-2 mt-1"
              />
              <span>the Children of (to establish custody, parent-time, or child support)</span>
            </label>
            <label className="flex items-start">
              <Checkbox
                checked={formData.case_type === "parentage"}
                onCheckedChange={(checked) => handleFieldChange("case_type", checked ? "parentage" : "")}
                className="mr-2 mt-1"
              />
              <span>the Parentage of the Children of (for a paternity case)</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div>
            <div className="mb-2">(name of Petitioner)</div>
            <Input
              value={(formData.petitioner_name as string) || ""}
              onChange={(e) => handleFieldChange("petitioner_name", e.target.value)}
              className="w-full border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
              placeholder="Click to enter petitioner name"
            />
            <div className="text-center mt-4 font-bold">and</div>
            <div className="mt-4 mb-2">(name of Respondent)</div>
            <Input
              value={(formData.respondent_name as string) || ""}
              onChange={(e) => handleFieldChange("respondent_name", e.target.value)}
              className="w-full border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
              placeholder="Click to enter respondent name"
            />
          </div>

          <div className="border border-gray-400 p-4">
            <div className="text-center font-bold mb-4">Counter Motion to</div>
            <Input
              value={(formData.motion_title as string) || ""}
              onChange={(e) => handleFieldChange("motion_title", e.target.value)}
              className="w-full border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6 mb-4"
              placeholder="(name of motion)"
            />
            <div className="text-xs text-gray-600 mb-4">(Utah Rule of Civil Procedure 101)</div>

            <label className="flex items-center mb-4">
              <Checkbox
                checked={formData.hearing_requested as boolean}
                onCheckedChange={(checked) => handleFieldChange("hearing_requested", checked)}
                className="mr-2"
              />
              <span>Hearing Requested</span>
            </label>

            <div className="space-y-3">
              <div>
                <div className="mb-1">Case Number</div>
                <Input
                  value={(formData.case_number as string) || ""}
                  onChange={(e) => handleFieldChange("case_number", e.target.value)}
                  className="w-full border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
                />
              </div>
              <div>
                <div className="mb-1">Judge</div>
                <Input
                  value={(formData.judge as string) || ""}
                  onChange={(e) => handleFieldChange("judge", e.target.value)}
                  className="w-full border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
                />
              </div>
              <div>
                <div className="mb-1">Commissioner</div>
                <Input
                  value={(formData.commissioner as string) || ""}
                  onChange={(e) => handleFieldChange("commissioner", e.target.value)}
                  className="w-full border-0 border-b-2 border-gray-800 rounded-none bg-transparent font-mono text-sm px-1 py-0 h-6"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-gray-600 mt-8 pt-4 border-t">
        <div>1103FAJ Approved May 21, 2018 / Revised May 1, 2022</div>
        <div className="flex justify-between mt-2">
          <span>Counter Motion - FA</span>
          <span>Page 1 of 5</span>
        </div>
      </div>
    </div>
  )

  const renderAiInterface = () => {
    const currentQuestion = aiQuestions[currentQuestionIndex]
    const completedQuestions = aiQuestions.filter((q) => q.answered).length
    const progressPercentage = Math.round((completedQuestions / aiQuestions.length) * 100)

    return (
      <div className="space-y-6">
        {/* Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-600" />
              AI Auto-Fill Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Questions Completed</span>
                <span className="text-sm font-medium">
                  {completedQuestions}/{aiQuestions.length}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              {progressPercentage === 100 && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm">Form completed by AI!</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Current Question */}
        {currentQuestion && !currentQuestion.answered && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                Question {currentQuestionIndex + 1} of {aiQuestions.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <p className="text-indigo-900 font-medium">{currentQuestion.question}</p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="ai-answer">Your Answer</Label>
                <Textarea
                  id="ai-answer"
                  value={aiAnswer}
                  onChange={(e) => setAiAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  rows={3}
                />
                <Button onClick={handleAiAnswer} disabled={!aiAnswer.trim() || isAiProcessing} className="w-full">
                  {isAiProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Bot className="w-4 h-4 mr-2" />
                      Submit Answer
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Completed Questions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Completed Answers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {aiQuestions
                .filter((q) => q.answered)
                .map((question, index) => (
                  <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="text-sm font-medium text-green-900 mb-1">{question.question}</div>
                    <div className="text-sm text-green-700">{formData[question.field] as string}</div>
                  </div>
                ))}
              {completedQuestions === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No questions answered yet. Start by answering the question above.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* AI Features */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">AI Features</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span>Smart field validation</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span>Legal terminology assistance</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span>Utah-specific requirements</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span>Auto-format phone numbers & addresses</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading official Utah state form...</p>
        </div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Form Not Found</h2>
          <p className="text-sm text-gray-600 mb-4">The requested form could not be found.</p>
          <Button onClick={() => router.push("/forms-resources")}>Back to Forms</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.push("/forms-resources")}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Forms
              </Button>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-xl font-bold text-gray-900">{form.title}</h1>
                  <Badge variant="outline" className="text-xs">
                    <Shield className="w-3 h-3 mr-1" />
                    Official Utah Form
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>Form {form.official_form_number || form.form_number}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />~{form.estimated_time || 15} min
                  </span>
                  <span>{form.category}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => router.push(`/forms/${formId}/fill`)}
                className="border-gray-300"
              >
                <FileText className="w-4 h-4 mr-2" />
                Interactive Form
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Form Description */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Form Preview & Filling Options
            </CardTitle>
            <p className="text-sm text-gray-600">{form.description}</p>
          </CardHeader>
        </Card>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <Button
            onClick={() => router.push(`/forms/${formId}/fill`)}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg h-auto"
            size="lg"
          >
            <User className="w-5 h-5 mr-2" />
            Continue with Manual Fill
          </Button>
          <Button
            onClick={() => router.push(`/forms/${formId}/fill?mode=ai`)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 text-lg h-auto"
            size="lg"
          >
            <Bot className="w-5 h-5 mr-2" />
            Start AI-Guided Fill
          </Button>
        </div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Clickable Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-green-600" />
                  Fill Out Yourself
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Click directly on the form fields to enter your information. All fields are interactive with solid
                  lines.
                </p>
              </CardHeader>
              <CardContent>
                <div className="max-h-[800px] overflow-y-auto">{renderClickableForm()}</div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - AI Auto-Fill */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-indigo-600" />
                  AI Auto-Fill
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Answer simple questions and let AI automatically fill out the form for you with proper formatting.
                </p>
              </CardHeader>
              <CardContent>{renderAiInterface()}</CardContent>
            </Card>
          </div>
        </div>

        {/* Additional Resources */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Additional Resources</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant="outline"
                onClick={() => window.open(form.instructions_url, "_blank")}
                className="justify-start"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Official Instructions
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/ask-ai?q=" + encodeURIComponent(`How do I fill out ${form.title}?`))}
                className="justify-start"
              >
                <HelpCircle className="w-4 h-4 mr-2" />
                Ask AI Assistant
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open("https://www.utahlegalaid.org", "_blank")}
                className="justify-start"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Utah Legal Aid
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
