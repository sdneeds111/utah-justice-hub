"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Gavel, ArrowLeft } from "lucide-react"

export default function BeginCasePage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    caseType: "",
    title: "",
    description: "",
    county: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Simulate saving to database
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Create URL parameters for the next steps page
      const params = new URLSearchParams({
        caseType: formData.caseType,
        title: formData.title,
        description: formData.description,
        county: formData.county,
      })

      // Navigate to next steps page with case data
      router.push(`/case-next-steps?${params.toString()}`)
    } catch (error) {
      console.error("Error creating case:", error)
      setIsSubmitting(false)
    }
  }

  const isFormValid = formData.caseType && formData.title && formData.description && formData.county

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
                <h1 className="text-2xl font-bold text-gray-900">Begin a New Case</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8">
        <Card className="shadow-lg">
          <form onSubmit={handleSubmit}>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">New Case Information</CardTitle>
              <CardDescription className="text-lg">
                Tell us about your legal matter so we can help you get started with the right forms and guidance.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Case Type */}
              <div className="space-y-2">
                <Label htmlFor="case-type" className="text-base font-semibold">
                  Case Type <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.caseType}
                  onValueChange={(value) => handleInputChange("caseType", value)}
                  required
                >
                  <SelectTrigger id="case-type" className="h-12">
                    <SelectValue placeholder="Select the type of legal case" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="divorce">Divorce / Separation</SelectItem>
                    <SelectItem value="child-custody">Child Custody</SelectItem>
                    <SelectItem value="child-support">Child Support</SelectItem>
                    <SelectItem value="small-claims">Small Claims</SelectItem>
                    <SelectItem value="eviction">Eviction / Housing</SelectItem>
                    <SelectItem value="protective-order">Protective Order</SelectItem>
                    <SelectItem value="name-change">Name Change</SelectItem>
                    <SelectItem value="probate">Probate / Estate</SelectItem>
                    <SelectItem value="bankruptcy">Bankruptcy</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Case Title */}
              <div className="space-y-2">
                <Label htmlFor="case-title" className="text-base font-semibold">
                  Case Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="case-title"
                  placeholder="e.g., Child Support Enforcement - Smith vs. Johnson"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  className="h-12"
                  required
                />
                <p className="text-sm text-gray-500">Give your case a descriptive title</p>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="case-description" className="text-base font-semibold">
                  Brief Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="case-description"
                  placeholder="Briefly describe your legal issue, what happened, and what outcome you're seeking..."
                  rows={4}
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  className="resize-none"
                  required
                />
                <p className="text-sm text-gray-500">Provide key details about your situation (2-3 sentences)</p>
              </div>

              {/* County */}
              <div className="space-y-2">
                <Label htmlFor="county" className="text-base font-semibold">
                  County <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.county} onValueChange={(value) => handleInputChange("county", value)} required>
                  <SelectTrigger id="county" className="h-12">
                    <SelectValue placeholder="Select the county where you'll file" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="salt-lake">Salt Lake County</SelectItem>
                    <SelectItem value="utah">Utah County</SelectItem>
                    <SelectItem value="davis">Davis County</SelectItem>
                    <SelectItem value="weber">Weber County</SelectItem>
                    <SelectItem value="washington">Washington County</SelectItem>
                    <SelectItem value="cache">Cache County</SelectItem>
                    <SelectItem value="summit">Summit County</SelectItem>
                    <SelectItem value="tooele">Tooele County</SelectItem>
                    <SelectItem value="iron">Iron County</SelectItem>
                    <SelectItem value="sanpete">Sanpete County</SelectItem>
                    <SelectItem value="carbon">Carbon County</SelectItem>
                    <SelectItem value="grand">Grand County</SelectItem>
                    <SelectItem value="uintah">Uintah County</SelectItem>
                    <SelectItem value="duchesne">Duchesne County</SelectItem>
                    <SelectItem value="wasatch">Wasatch County</SelectItem>
                    <SelectItem value="morgan">Morgan County</SelectItem>
                    <SelectItem value="rich">Rich County</SelectItem>
                    <SelectItem value="box-elder">Box Elder County</SelectItem>
                    <SelectItem value="beaver">Beaver County</SelectItem>
                    <SelectItem value="garfield">Garfield County</SelectItem>
                    <SelectItem value="kane">Kane County</SelectItem>
                    <SelectItem value="millard">Millard County</SelectItem>
                    <SelectItem value="piute">Piute County</SelectItem>
                    <SelectItem value="sevier">Sevier County</SelectItem>
                    <SelectItem value="wayne">Wayne County</SelectItem>
                    <SelectItem value="juab">Juab County</SelectItem>
                    <SelectItem value="emery">Emery County</SelectItem>
                    <SelectItem value="daggett">Daggett County</SelectItem>
                    <SelectItem value="other">Other / Not Sure</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-500">Choose the county where you plan to file your case</p>
              </div>
            </CardContent>

            <CardFooter className="flex justify-between pt-6">
              <Button variant="outline" type="button" onClick={() => router.push("/")} className="px-8">
                Cancel
              </Button>
              <Button type="submit" disabled={!isFormValid || isSubmitting} className="px-8">
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Case...
                  </>
                ) : (
                  "Continue to Next Steps"
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">Need help deciding what type of case to file?</p>
          <Button
            variant="outline"
            onClick={() => router.push("/ask-ai?q=What type of legal case should I file?")}
            className="bg-transparent"
          >
            Ask AI Assistant
          </Button>
        </div>
      </div>
    </div>
  )
}
