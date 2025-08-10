"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, Clock } from "lucide-react"

interface Step {
  id: string
  title: string
  description: string
  status: "completed" | "current" | "upcoming"
  estimatedTime?: string
}

interface StepsCardProps {
  title: string
  steps: Step[]
}

export function StepsCard({ title, steps }: StepsCardProps) {
  const getStepIcon = (status: Step["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "current":
        return <Circle className="w-4 h-4 text-indigo-600 fill-indigo-100" />
      case "upcoming":
        return <Circle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStepColor = (status: Step["status"]) => {
    switch (status) {
      case "completed":
        return "text-green-600"
      case "current":
        return "text-indigo-600"
      case "upcoming":
        return "text-gray-400"
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="w-4 h-4 text-indigo-600" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div key={step.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                {getStepIcon(step.status)}
                {index < steps.length - 1 && <div className="w-px h-8 bg-gray-200 mt-1" />}
              </div>
              <div className="flex-1 pb-2">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`font-medium text-sm ${getStepColor(step.status)}`}>{step.title}</h3>
                  {step.estimatedTime && (
                    <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                      {step.estimatedTime}
                    </Badge>
                  )}
                </div>
                <p className="text-gray-600 text-xs leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
