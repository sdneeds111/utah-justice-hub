"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, AlertCircle } from "lucide-react"

interface Task {
  id: string
  title: string
  status: "completed" | "in-progress" | "pending"
  description: string
}

export function ProgressTracker() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Mock tasks for demonstration
    const mockTasks: Task[] = [
      {
        id: "1",
        title: "Initial Consultation",
        status: "completed",
        description: "Discussed your legal matter with AI assistant",
      },
      {
        id: "2",
        title: "Document Review",
        status: "in-progress",
        description: "Analyzing uploaded documents and forms",
      },
      {
        id: "3",
        title: "Form Preparation",
        status: "pending",
        description: "Prepare required legal forms for filing",
      },
    ]

    // Only show if there are active tasks
    const hasActiveTasks = mockTasks.some((task) => task.status !== "pending")
    if (hasActiveTasks) {
      setTasks(mockTasks)
      setIsVisible(true)
    }
  }, [])

  if (!isVisible || tasks.length === 0) {
    return null
  }

  const getStatusIcon = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "in-progress":
        return <Clock className="w-4 h-4 text-blue-600" />
      case "pending":
        return <AlertCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusBadge = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      case "in-progress":
        return <Badge className="bg-blue-100 text-blue-800">In Progress</Badge>
      case "pending":
        return <Badge variant="secondary">Pending</Badge>
    }
  }

  return (
    <div className="fixed bottom-4 right-4 w-80 z-50">
      <Card className="shadow-lg">
        <CardContent className="p-4">
          <h3 className="font-semibold mb-3">Your Progress</h3>
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-start gap-3">
                {getStatusIcon(task.status)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium truncate">{task.title}</h4>
                    {getStatusBadge(task.status)}
                  </div>
                  <p className="text-xs text-gray-600">{task.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
