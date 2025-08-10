"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MessageSquare,
  Search,
  FileText,
  CheckCircle,
  ArrowRight,
  Brain,
  Scale,
  Clock,
  Shield,
  PlayCircle,
} from "lucide-react"

export function HowItWorksDialog() {
  const [open, setOpen] = useState(false)

  const steps = [
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "Ask Your Question",
      description: "Type your legal question in plain English. Our AI understands complex legal scenarios.",
      details: ["Natural language processing", "Context-aware responses", "Multi-part question handling"],
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: <Search className="w-8 h-8" />,
      title: "AI Research & Analysis",
      description: "Our AI searches Utah legal databases, statutes, and case law to find relevant information.",
      details: ["Utah Code database search", "Case law analysis", "Precedent identification"],
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: "Comprehensive Response",
      description: "Receive detailed answers with legal citations, success likelihood, and next steps.",
      details: ["Legal authority citations", "Success probability analysis", "Actionable recommendations"],
      color: "from-green-500 to-green-600",
    },
    {
      icon: <CheckCircle className="w-8 h-8" />,
      title: "Take Action",
      description: "Follow personalized guidance, download forms, or connect with local attorneys.",
      details: ["Document templates", "Attorney referrals", "Court filing guidance"],
      color: "from-orange-500 to-orange-600",
    },
  ]

  const features = [
    {
      icon: <Brain className="w-6 h-6" />,
      title: "AI-Powered Analysis",
      description: "Advanced machine learning trained on Utah legal databases",
    },
    {
      icon: <Scale className="w-6 h-6" />,
      title: "Legal Authority",
      description: "Every answer backed by statutes, regulations, and case law",
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Instant Results",
      description: "Get comprehensive legal guidance in seconds, not hours",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Confidential & Secure",
      description: "Your legal questions and data are protected and private",
    },
  ]

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 hover:border-white/40 px-8 py-4 rounded-xl font-semibold group"
        >
          <PlayCircle className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
          How It Works
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center pb-6">
          <DialogTitle className="text-3xl font-bold mb-4">How Utah Justice AI Works</DialogTitle>
          <DialogDescription className="text-lg text-gray-600">
            Get expert-level legal guidance in four simple steps
          </DialogDescription>
        </DialogHeader>

        {/* Steps */}
        <div className="space-y-8 mb-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {index < steps.length - 1 && (
                <div className="absolute left-8 top-16 w-0.5 h-16 bg-gradient-to-b from-gray-300 to-transparent" />
              )}
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start gap-6">
                    <div
                      className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${step.color} flex items-center justify-center flex-shrink-0 shadow-lg`}
                    >
                      {step.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <Badge variant="outline" className="text-sm font-semibold">
                          Step {index + 1}
                        </Badge>
                        <h3 className="text-xl font-bold text-gray-900">{step.title}</h3>
                      </div>
                      <p className="text-gray-600 mb-4 text-lg">{step.description}</p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {step.details.map((detail, detailIndex) => (
                          <div key={detailIndex} className="flex items-center gap-2 text-sm text-gray-500">
                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span>{detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Features Grid */}
        <div className="border-t pt-8">
          <h3 className="text-2xl font-bold text-center mb-6">Why Choose Utah Justice AI?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 bg-gray-50 hover:bg-gray-100 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      {feature.icon}
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center pt-8 border-t">
          <Button
            onClick={() => {
              setOpen(false)
              window.location.href = "/ask-ai"
            }}
            size="lg"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 group"
          >
            Try It Now - Free
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
          <p className="text-sm text-gray-500 mt-3">No credit card required • Get started in seconds</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
