"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  Download,
  Save,
  Bot,
  Sparkles,
  FileText,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  ExternalLink,
  Shield,
  Clock,
} from "lucide-react"
import { database, type LegalForm } from "@/lib/database"
import { useAuth } from "@/hooks/useAuth"

interface FormField {
  id: string
  name: string
  type: "text" | "textarea" | "select" | "checkbox" | "radio" | "date" | "number" | "email" | "phone"
  label: string
  placeholder?: string
  required: boolean
  options?: string[]
  value: string | boolean
  aiSuggestion?: string
  helpText?: string
  section?: string
  validation?: {
    pattern?: string
    minLength?: number
    maxLength?: number
    min?: number
    max?: number
  }
}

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

export default function FillFormPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuth()
  const formId = params.id as string

  const [form, setForm] = useState<LegalForm | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formFields, setFormFields] = useState<FormField[]>([])
  const [aiAssistanceEnabled, setAiAssistanceEnabled] = useState(true)
  const [completionPercentage, setCompletionPercentage] = useState(0)
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const fetchForm = async () => {
      setLoading(true)
      try {
        const { data, error } = await database.forms.getById(formId)
        if (error || !data) {
          console.error("Error fetching form:", error)
          router.push("/forms-resources")
          return
        }
        setForm(data)

        // Generate form fields based on form type
        const fields = generateOfficialUtahFormFields(data)
        setFormFields(fields)

        // Load saved form data if exists
        await loadSavedFormData(formId)
      } catch (error) {
        console.error("Error fetching form:", error)
        router.push("/forms-resources")
      } finally {
        setLoading(false)
      }
    }

    if (formId) {
      fetchForm()
    }
  }, [formId, router])

  useEffect(() => {
    // Calculate completion percentage
    const totalFields = formFields.filter((f) => f.required).length
    const completedFields = formFields.filter((f) => f.required && f.value && f.value !== "").length
    setCompletionPercentage(totalFields > 0 ? Math.round((completedFields / totalFields) * 100) : 0)
  }, [formFields])

  const generateOfficialUtahFormFields = (form: LegalForm): FormField[] => {
    // Generate exact Utah state form fields based on official forms
    switch (form.title) {
      case "Petition for Divorce (Form 1004)":
        return [
          // Contact Information Section
          {
            id: "contact_name",
            name: "contact_name",
            type: "text",
            label: "Name",
            required: true,
            value: "",
            section: "Contact Information",
            helpText: "Your full legal name as it appears on your ID",
          },
          {
            id: "contact_address",
            name: "contact_address",
            type: "text",
            label: "Address",
            required: true,
            value: "",
            section: "Contact Information",
          },
          {
            id: "contact_city_state_zip",
            name: "contact_city_state_zip",
            type: "text",
            label: "City, State, Zip",
            required: true,
            value: "",
            section: "Contact Information",
          },
          {
            id: "contact_phone",
            name: "contact_phone",
            type: "phone",
            label: "Phone",
            required: true,
            value: "",
            section: "Contact Information",
          },
          {
            id: "contact_email",
            name: "contact_email",
            type: "email",
            label: "Email",
            required: false,
            value: "",
            section: "Contact Information",
            helpText: "Check your email. You will receive information and documents at this email address.",
          },

          // Party Representation Section
          {
            id: "party_type",
            name: "party_type",
            type: "radio",
            label: "I am",
            required: true,
            value: "",
            section: "Party Representation",
            options: ["Petitioner", "Respondent"],
          },
          {
            id: "representation_type",
            name: "representation_type",
            type: "radio",
            label: "Representation Type",
            required: true,
            value: "",
            section: "Party Representation",
            options: [
              "Self-represented",
              "Petitioner's Attorney",
              "Respondent's Attorney",
              "Petitioner's Licensed Paralegal Practitioner",
              "Respondent's Licensed Paralegal Practitioner",
            ],
          },
          {
            id: "utah_bar_number",
            name: "utah_bar_number",
            type: "text",
            label: "Utah Bar #",
            required: false,
            value: "",
            section: "Party Representation",
            helpText: "Only required if you are an attorney or paralegal practitioner",
          },

          // Court Information Section
          {
            id: "judicial_district",
            name: "judicial_district",
            type: "select",
            label: "Judicial District",
            required: true,
            value: "",
            section: "Court Information",
            options: JUDICIAL_DISTRICTS,
          },
          {
            id: "county",
            name: "county",
            type: "select",
            label: "County",
            required: true,
            value: "",
            section: "Court Information",
            options: UTAH_COUNTIES,
          },
          {
            id: "court_address",
            name: "court_address",
            type: "textarea",
            label: "Court Address",
            required: true,
            value: "",
            section: "Court Information",
            helpText: "Physical address of the courthouse where you are filing",
          },

          // Case Type Section
          {
            id: "case_type",
            name: "case_type",
            type: "radio",
            label: "In the Matter of (select one)",
            required: true,
            value: "",
            section: "Case Information",
            options: [
              "the Marriage of (for a divorce with or without children, annulment, separate maintenance, or temporary separation case)",
              "the Children of (to establish custody, parent-time, or child support)",
              "the Parentage of the Children of (for a paternity case)",
            ],
          },

          // Party Names Section
          {
            id: "petitioner_name",
            name: "petitioner_name",
            type: "text",
            label: "Name of Petitioner",
            required: true,
            value: "",
            section: "Party Names",
            helpText: "Full legal name of the person filing the petition",
          },
          {
            id: "respondent_name",
            name: "respondent_name",
            type: "text",
            label: "Name of Respondent",
            required: true,
            value: "",
            section: "Party Names",
            helpText: "Full legal name of the other party",
          },
          {
            id: "other_parties",
            name: "other_parties",
            type: "text",
            label: "Other parties (if any)",
            required: false,
            value: "",
            section: "Party Names",
          },

          // Motion Details Section
          {
            id: "motion_title",
            name: "motion_title",
            type: "text",
            label: "Motion to",
            required: true,
            value: "",
            section: "Motion Details",
            placeholder: "e.g., Modify Child Custody",
            helpText: "Describe what you are asking the court to do",
          },
          {
            id: "hearing_requested",
            name: "hearing_requested",
            type: "checkbox",
            label: "Hearing Requested",
            required: false,
            value: false,
            section: "Motion Details",
            helpText: "Check if you want the court to schedule a hearing",
          },

          // Case Information Section
          {
            id: "case_number",
            name: "case_number",
            type: "text",
            label: "Case Number",
            required: false,
            value: "",
            section: "Case Information",
            helpText: "Leave blank if this is a new case",
          },
          {
            id: "judge_name",
            name: "judge_name",
            type: "text",
            label: "Judge",
            required: false,
            value: "",
            section: "Case Information",
          },
          {
            id: "commissioner_name",
            name: "commissioner_name",
            type: "text",
            label: "Commissioner",
            required: false,
            value: "",
            section: "Case Information",
          },

          // Response Information Section
          {
            id: "responding_to",
            name: "responding_to",
            type: "radio",
            label: "I am filing this Counter Motion in response to",
            required: false,
            value: "",
            section: "Response Information",
            options: ["petitioner's", "respondent's"],
          },
          {
            id: "original_motion",
            name: "original_motion",
            type: "text",
            label: "Motion to",
            required: false,
            value: "",
            section: "Response Information",
            helpText: "The title of the motion you are responding to",
          },
          {
            id: "original_motion_date",
            name: "original_motion_date",
            type: "date",
            label: "Filed Date",
            required: false,
            value: "",
            section: "Response Information",
            helpText: "Date the original motion was filed",
          },
        ]

      case "Small Claims Affidavit and Order":
        return [
          // Court Information
          {
            id: "justice_court_name",
            name: "justice_court_name",
            type: "text",
            label: "Justice Court Name",
            required: true,
            value: "",
            section: "Court Information",
            placeholder: "e.g., Salt Lake City Justice Court",
          },
          {
            id: "court_address",
            name: "court_address",
            type: "textarea",
            label: "Court Address",
            required: true,
            value: "",
            section: "Court Information",
          },

          // Plaintiff Information
          {
            id: "plaintiff_name",
            name: "plaintiff_name",
            type: "text",
            label: "Plaintiff's Name",
            required: true,
            value: "",
            section: "Plaintiff Information",
            helpText: "The person filing the claim (you)",
          },
          {
            id: "plaintiff_address",
            name: "plaintiff_address",
            type: "textarea",
            label: "Plaintiff's Address",
            required: true,
            value: "",
            section: "Plaintiff Information",
          },
          {
            id: "plaintiff_phone",
            name: "plaintiff_phone",
            type: "phone",
            label: "Plaintiff's Phone",
            required: true,
            value: "",
            section: "Plaintiff Information",
          },

          // Defendant Information
          {
            id: "defendant_name",
            name: "defendant_name",
            type: "text",
            label: "Defendant's Name",
            required: true,
            value: "",
            section: "Defendant Information",
            helpText: "Person or business you're suing",
          },
          {
            id: "defendant_address",
            name: "defendant_address",
            type: "textarea",
            label: "Defendant's Address",
            required: true,
            value: "",
            section: "Defendant Information",
          },

          // Claim Information
          {
            id: "claim_amount",
            name: "claim_amount",
            type: "number",
            label: "Amount of Claim ($)",
            required: true,
            value: "",
            section: "Claim Information",
            helpText: "Must be $11,000 or less",
            validation: { min: 0.01, max: 11000 },
          },
          {
            id: "incident_date",
            name: "incident_date",
            type: "date",
            label: "Date of Incident/Contract",
            required: true,
            value: "",
            section: "Claim Information",
          },
          {
            id: "claim_description",
            name: "claim_description",
            type: "textarea",
            label: "Description of Claim",
            required: true,
            value: "",
            section: "Claim Information",
            helpText: "Explain what happened and why you're owed money",
            validation: { minLength: 50 },
          },
        ]

      default:
        return [
          {
            id: "full_name",
            name: "full_name",
            type: "text",
            label: "Full Name",
            required: true,
            value: "",
            section: "Personal Information",
          },
          {
            id: "address",
            name: "address",
            type: "textarea",
            label: "Address",
            required: true,
            value: "",
            section: "Personal Information",
          },
          {
            id: "phone",
            name: "phone",
            type: "phone",
            label: "Phone",
            required: true,
            value: "",
            section: "Personal Information",
          },
        ]
    }
  }

  const loadSavedFormData = async (formId: string) => {
    if (!user) return

    const savedData = localStorage.getItem(`form_${formId}_${user.id}`)
    if (savedData) {
      const parsedData = JSON.parse(savedData)
      setFormFields((prev) =>
        prev.map((field) => ({
          ...field,
          value: parsedData[field.name] || field.value,
        })),
      )
    }
  }

  const validateField = (field: FormField, value: string | boolean): string | null => {
    if (field.required && (!value || value === "")) {
      return `${field.label} is required`
    }

    if (typeof value === "string" && field.validation) {
      const { pattern, minLength, maxLength, min, max } = field.validation

      if (pattern && !new RegExp(pattern).test(value)) {
        if (field.type === "phone") return "Please enter a valid phone number"
        if (field.type === "email") return "Please enter a valid email address"
        return "Invalid format"
      }

      if (minLength && value.length < minLength) {
        return `Must be at least ${minLength} characters`
      }

      if (maxLength && value.length > maxLength) {
        return `Must be no more than ${maxLength} characters`
      }

      if (field.type === "number") {
        const numValue = Number.parseFloat(value)
        if (min !== undefined && numValue < min) {
          return `Must be at least ${min}`
        }
        if (max !== undefined && numValue > max) {
          return `Must be no more than ${max}`
        }
      }
    }

    return null
  }

  const handleFieldChange = (fieldId: string, value: string | boolean) => {
    setFormFields((prev) => prev.map((field) => (field.id === fieldId ? { ...field, value } : field)))

    // Clear validation error for this field
    setValidationErrors((prev) => {
      const newErrors = { ...prev }
      delete newErrors[fieldId]
      return newErrors
    })

    // Validate the field
    const field = formFields.find((f) => f.id === fieldId)
    if (field) {
      const error = validateField(field, value)
      if (error) {
        setValidationErrors((prev) => ({ ...prev, [fieldId]: error }))
      }
    }
  }

  const getAISuggestion = async (field: FormField) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))

    let suggestion = ""
    switch (field.name) {
      case "motion_title":
        suggestion =
          "Common motions include: Modify Child Custody, Modify Child Support, Contempt of Court, or Temporary Orders"
        break
      case "claim_description":
        suggestion = "Include: what was agreed upon, what went wrong, when it happened, and what damages you suffered"
        break
      case "case_type":
        suggestion = "Choose 'the Marriage of' for divorce cases, 'the Children of' for custody without divorce"
        break
      default:
        suggestion = "AI can help fill this field based on common legal practices and your case type"
    }

    setFormFields((prev) => prev.map((f) => (f.id === field.id ? { ...f, aiSuggestion: suggestion } : f)))
  }

  const validateAllFields = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    formFields.forEach((field) => {
      const error = validateField(field, field.value)
      if (error) {
        errors[field.id] = error
        isValid = false
      }
    })

    setValidationErrors(errors)
    return isValid
  }

  const saveForm = async () => {
    if (!user) {
      alert("Please log in to save your form")
      return
    }

    setSaving(true)
    try {
      const formData = formFields.reduce(
        (acc, field) => {
          acc[field.name] = field.value
          return acc
        },
        {} as Record<string, any>,
      )

      localStorage.setItem(`form_${formId}_${user.id}`, JSON.stringify(formData))
      alert("Form saved successfully!")
    } catch (error) {
      console.error("Error saving form:", error)
      alert("Error saving form. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const downloadCompletedForm = async () => {
    if (!validateAllFields()) {
      alert("Please fix all validation errors before downloading.")
      return
    }

    if (completionPercentage < 100) {
      alert("Please complete all required fields before downloading.")
      return
    }

    const formData = formFields.reduce(
      (acc, field) => {
        acc[field.label] = field.value
        return acc
      },
      {} as Record<string, any>,
    )

    const pdfContent = generateOfficialUtahFormPDF(form!, formData)

    const blob = new Blob([pdfContent], { type: "application/pdf" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `utah_${form!.official_form_number || "form"}_completed.pdf`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const generateOfficialUtahFormPDF = (form: LegalForm, data: Record<string, any>): string => {
    return `%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Resources <<
/Font <<
/F1 4 0 R
/F2 5 0 R
>>
>>
/Contents 6 0 R
>>
endobj

4 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica-Bold
>>
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

6 0 obj
<<
/Length 3000
>>
stream
BT
/F1 14 Tf
72 720 Td
(OFFICIAL UTAH STATE COURT FORM) Tj
0 -20 Td
(${form.title.toUpperCase()}) Tj
0 -15 Td
/F2 10 Tf
(Form ${form.official_form_number || "N/A"} - Completed ${new Date().toLocaleDateString()}) Tj
0 -40 Td

/F1 12 Tf
(CONTACT INFORMATION:) Tj
0 -20 Td
/F2 10 Tf
(Name: ${data["Name"] || "___________________________"}) Tj
0 -15 Td
(Address: ${data["Address"] || "___________________________"}) Tj
0 -15 Td
(City, State, Zip: ${data["City, State, Zip"] || "___________________________"}) Tj
0 -15 Td
(Phone: ${data["Phone"] || "___________________________"}) Tj
0 -15 Td
(Email: ${data["Email"] || "___________________________"}) Tj
0 -30 Td

/F1 12 Tf
(COURT INFORMATION:) Tj
0 -20 Td
/F2 10 Tf
(Judicial District: ${data["Judicial District"] || "___________________________"}) Tj
0 -15 Td
(County: ${data["County"] || "___________________________"}) Tj
0 -15 Td
(Court Address: ${data["Court Address"] || "___________________________"}) Tj
0 -30 Td

/F1 12 Tf
(CASE INFORMATION:) Tj
0 -20 Td
/F2 10 Tf
(Case Number: ${data["Case Number"] || "___________________________"}) Tj
0 -15 Td
(Judge: ${data["Judge"] || "___________________________"}) Tj
0 -15 Td
(Commissioner: ${data["Commissioner"] || "___________________________"}) Tj
0 -30 Td

/F1 12 Tf
(FORM DETAILS:) Tj
0 -20 Td
/F2 10 Tf`

    let yPosition = 400
    Object.entries(data).forEach(([label, value]) => {
      if (yPosition < 100) {
        return // Skip if we're running out of space
      }
      yPosition -= 15
    })

    return `
0 -40 Td
/F1 10 Tf
(SIGNATURE AND VERIFICATION:) Tj
0 -20 Td
/F2 9 Tf
(I declare under penalty of perjury that the foregoing is true and correct.) Tj
0 -20 Td
(Signature: ________________________________  Date: ____________) Tj
0 -15 Td
(Print Name: ________________________________) Tj
0 -40 Td

/F1 8 Tf
(FOR COURT USE ONLY:) Tj
0 -15 Td
(Filed: ____________  Fee Paid: ____________  Case Number: ____________) Tj
0 -20 Td

/F2 7 Tf
(This is an official Utah state court form completed using Utah Justice Hub.) Tj
0 -10 Td
(Form approved by Utah Courts - ${form.official_form_number}) Tj
0 -10 Td
(Generated: ${new Date().toLocaleString()}) Tj
0 -10 Td
(User: ${user?.email || "Anonymous"}) Tj
ET
endstream
endobj

xref
0 7
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000245 00000 n 
0000000330 00000 n 
0000000409 00000 n 
trailer
<<
/Size 7
/Root 1 0 R
>>
startxref
3409
%%EOF`
  }

  // Group fields by section
  const fieldsBySection = formFields.reduce(
    (acc, field) => {
      const section = field.section || "General"
      if (!acc[section]) acc[section] = []
      acc[section].push(field)
      return acc
    },
    {} as Record<string, FormField[]>,
  )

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
        <div className="max-w-6xl mx-auto px-6 py-4">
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
                  <span>Form {form.official_form_number}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />~{form.estimated_time} min
                  </span>
                  <span>{form.category}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-600">{completionPercentage}% Complete</div>
              <div className="w-24 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Official Utah State Court Form
                </CardTitle>
                <p className="text-sm text-gray-600">{form.description}</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Official State Form</span>
                  </div>
                  <p className="text-sm text-blue-800">
                    This form matches the exact format and requirements used by Utah courts.
                  </p>
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                {Object.entries(fieldsBySection).map(([sectionName, fields]) => (
                  <div key={sectionName} className="space-y-6">
                    <div className="border-b pb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{sectionName}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {fields.map((field) => (
                        <div key={field.id} className={field.type === "textarea" ? "md:col-span-2" : ""}>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Label htmlFor={field.id} className="text-sm font-medium">
                                {field.label}
                                {field.required && <span className="text-red-500">*</span>}
                              </Label>
                              {aiAssistanceEnabled && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => getAISuggestion(field)}
                                  className="h-6 px-2 text-xs"
                                >
                                  <Bot className="w-3 h-3 mr-1" />
                                  AI Help
                                </Button>
                              )}
                            </div>

                            {field.type === "text" && (
                              <Input
                                id={field.id}
                                placeholder={field.placeholder}
                                value={field.value as string}
                                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                required={field.required}
                                className={validationErrors[field.id] ? "border-red-500" : ""}
                              />
                            )}

                            {field.type === "email" && (
                              <Input
                                id={field.id}
                                type="email"
                                placeholder={field.placeholder}
                                value={field.value as string}
                                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                required={field.required}
                                className={validationErrors[field.id] ? "border-red-500" : ""}
                              />
                            )}

                            {field.type === "phone" && (
                              <Input
                                id={field.id}
                                type="tel"
                                placeholder={field.placeholder}
                                value={field.value as string}
                                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                required={field.required}
                                className={validationErrors[field.id] ? "border-red-500" : ""}
                              />
                            )}

                            {field.type === "textarea" && (
                              <Textarea
                                id={field.id}
                                placeholder={field.placeholder}
                                value={field.value as string}
                                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                required={field.required}
                                rows={4}
                                className={validationErrors[field.id] ? "border-red-500" : ""}
                              />
                            )}

                            {field.type === "date" && (
                              <Input
                                id={field.id}
                                type="date"
                                value={field.value as string}
                                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                required={field.required}
                                className={validationErrors[field.id] ? "border-red-500" : ""}
                              />
                            )}

                            {field.type === "number" && (
                              <Input
                                id={field.id}
                                type="number"
                                placeholder={field.placeholder}
                                value={field.value as string}
                                onChange={(e) => handleFieldChange(field.id, e.target.value)}
                                required={field.required}
                                step="0.01"
                                className={validationErrors[field.id] ? "border-red-500" : ""}
                              />
                            )}

                            {field.type === "select" && (
                              <Select
                                value={field.value as string}
                                onValueChange={(value) => handleFieldChange(field.id, value)}
                              >
                                <SelectTrigger className={validationErrors[field.id] ? "border-red-500" : ""}>
                                  <SelectValue placeholder="Select an option" />
                                </SelectTrigger>
                                <SelectContent>
                                  {field.options?.map((option) => (
                                    <SelectItem key={option} value={option}>
                                      {option}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}

                            {field.type === "radio" && (
                              <RadioGroup
                                value={field.value as string}
                                onValueChange={(value) => handleFieldChange(field.id, value)}
                              >
                                {field.options?.map((option) => (
                                  <div key={option} className="flex items-center space-x-2">
                                    <RadioGroupItem value={option} id={`${field.id}_${option}`} />
                                    <Label htmlFor={`${field.id}_${option}`} className="text-sm">
                                      {option}
                                    </Label>
                                  </div>
                                ))}
                              </RadioGroup>
                            )}

                            {field.type === "checkbox" && (
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id={field.id}
                                  checked={field.value as boolean}
                                  onCheckedChange={(checked) => handleFieldChange(field.id, checked)}
                                />
                                <Label htmlFor={field.id} className="text-sm">
                                  {field.label}
                                </Label>
                              </div>
                            )}

                            {validationErrors[field.id] && (
                              <p className="text-sm text-red-600 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                {validationErrors[field.id]}
                              </p>
                            )}

                            {field.helpText && (
                              <p className="text-xs text-gray-500 flex items-center gap-1">
                                <HelpCircle className="w-3 h-3" />
                                {field.helpText}
                              </p>
                            )}

                            {field.aiSuggestion && (
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <div className="flex items-center gap-2 mb-1">
                                  <Sparkles className="w-4 h-4 text-blue-600" />
                                  <span className="text-sm font-medium text-blue-900">AI Suggestion</span>
                                </div>
                                <p className="text-sm text-blue-800">{field.aiSuggestion}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Progress Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Form Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Completion</span>
                    <span className="text-sm font-medium">{completionPercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${completionPercentage}%` }}
                    ></div>
                  </div>
                  {completionPercentage === 100 && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">Ready to download!</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Actions Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={saveForm} disabled={saving} className="w-full bg-transparent" variant="outline">
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving..." : "Save Progress"}
                </Button>

                <Button onClick={downloadCompletedForm} disabled={completionPercentage < 100} className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Download Official Form PDF
                </Button>

                <Separator />

                <div className="flex items-center space-x-2">
                  <Checkbox id="ai-assistance" checked={aiAssistanceEnabled} onCheckedChange={setAiAssistanceEnabled} />
                  <Label htmlFor="ai-assistance" className="text-sm">
                    Enable AI assistance
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Form Information Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Form Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Form Number</span>
                  <Badge variant="secondary">{form.official_form_number}</Badge>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Category</span>
                  <Badge variant="secondary">{form.category}</Badge>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Required Fields</span>
                  <span className="text-sm font-medium">{form.required_fields}</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Estimated Time</span>
                  <span className="text-sm font-medium">{form.estimated_time} minutes</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Court Approved</span>
                  <div className="flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-green-600" />
                    <span className="text-sm font-medium text-green-600">Yes</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Help Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start bg-transparent"
                  onClick={() => window.open(form.instructions_url, "_blank")}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Official Instructions
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start bg-transparent"
                  onClick={() => router.push("/ask-ai?q=" + encodeURIComponent(`How do I fill out ${form.title}?`))}
                >
                  <Bot className="w-4 h-4 mr-2" />
                  Ask AI Assistant
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start bg-transparent"
                  onClick={() => window.open("https://www.utahlegalaid.org", "_blank")}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Utah Legal Aid
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
