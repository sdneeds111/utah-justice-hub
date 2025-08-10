"use client"

import { useState } from "react"
import { DocumentUpload } from "@/components/document-upload"
import { TaskManager } from "@/components/task-manager"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Scale, Target, BookOpen, Upload, AlertTriangle, TrendingUp } from "lucide-react"
import type { DocumentAnalysis } from "@/lib/ai/document-analyzer"

export default function DocumentAnalysisPage() {
  const [recentAnalyses, setRecentAnalyses] = useState<DocumentAnalysis[]>([])

  const handleAnalysisComplete = (analysis: DocumentAnalysis) => {
    setRecentAnalyses((prev) => [analysis, ...prev.slice(0, 4)])
  }

  const features = [
    {
      icon: <Upload className="w-6 h-6 text-blue-600" />,
      title: "Upload Any Legal Document",
      description: "Complaints, answers, motions, contracts, evidence - we analyze it all",
    },
    {
      icon: <Scale className="w-6 h-6 text-green-600" />,
      title: "Identify Legal Issues",
      description: "Spot potential problems, procedural issues, and substantive claims",
    },
    {
      icon: <Target className="w-6 h-6 text-purple-600" />,
      title: "Success Likelihood",
      description: "AI-powered estimates based on Utah precedent and case factors",
    },
    {
      icon: <BookOpen className="w-6 h-6 text-orange-600" />,
      title: "Explain Like I'm 12",
      description: "Complex legal concepts translated into plain English",
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Content */}
      <div className="flex-1 p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Legal Document Analysis</h1>
          <p className="text-gray-600 text-lg">
            Upload your legal documents for instant AI analysis, issue identification, and success predictions
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {features.map((feature, index) => (
            <Card key={index} className="text-center">
              <CardContent className="pt-6">
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Document Upload Component */}
        <DocumentUpload onAnalysisComplete={handleAnalysisComplete} />

        {/* Recent Analyses */}
        {recentAnalyses.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Recent Analyses
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAnalyses.map((analysis, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 mb-1">{analysis.summary.substring(0, 100)}...</p>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4" />
                            {analysis.legalIssues.length} issues found
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-4 h-4" />
                            {analysis.strengthAssessment.overallStrength} case
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant={
                          analysis.strengthAssessment.overallStrength === "strong"
                            ? "default"
                            : analysis.strengthAssessment.overallStrength === "moderate"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {analysis.strengthAssessment.likelihood}% success
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {analysis.legalIssues.slice(0, 3).map((issue, issueIndex) => (
                        <Badge key={issueIndex} variant="outline" className="text-xs">
                          {issue.issue}
                        </Badge>
                      ))}
                      {analysis.legalIssues.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{analysis.legalIssues.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-blue-100 rounded-full">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900 mb-2">How Document Analysis Works</h3>
                <div className="text-blue-800 space-y-2 text-sm">
                  <p>
                    <strong>1. Upload or Paste:</strong> Add your legal document (complaint, answer, motion, contract,
                    etc.)
                  </p>
                  <p>
                    <strong>2. AI Analysis:</strong> Our AI identifies legal issues, analyzes case strength, and finds
                    relevant precedents
                  </p>
                  <p>
                    <strong>3. Success Prediction:</strong> Get likelihood estimates based on Utah law and similar cases
                  </p>
                  <p>
                    <strong>4. Plain English:</strong> Complex legal concepts explained in simple terms
                  </p>
                </div>
                <div className="mt-4 p-3 bg-blue-100 rounded-lg">
                  <p className="text-xs text-blue-700">
                    <strong>Disclaimer:</strong> This AI analysis is for informational purposes only and does not
                    constitute legal advice. Always consult with a qualified Utah attorney for specific legal matters.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Task Manager Sidebar */}
      <TaskManager variant="sidebar" />
    </div>
  )
}
