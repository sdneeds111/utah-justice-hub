"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Minimize2,
  Maximize2,
  Calendar,
  FileText,
  MessageSquare,
  Scale,
} from "lucide-react"

interface Task {
  id: string
  title: string
  description: string
  status: "pending" | "in-progress" | "completed"
  priority: "low" | "medium" | "high"
  dueDate?: string
  category: "document" | "consultation" | "research" | "filing"
}

export function TaskManager() {
  const [isMinimized, setIsMinimized] = useState(false)
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "1",
      title: "Review Divorce Papers",
      description: "Analyze divorce petition and prepare response strategy",
      status: "pending",
      priority: "high",
      dueDate: "2024-01-15",
      category: "document",
    },
    {
      id: "2",
      title: "Schedule Legal Consultation",
      description: "Book appointment with family law attorney",
      status: "in-progress",
      priority: "medium",
      dueDate: "2024-01-12",
      category: "consultation",
    },
    {
      id: "3",
      title: "Research Child Custody Laws",
      description: "Understand Utah child custody statutes and precedents",
      status: "completed",
      priority: "medium",
      category: "research",
    },
    {
      id: "4",
      title: "File Court Documents",
      description: "Submit response to court by deadline",
      status: "pending",
      priority: "high",
      dueDate: "2024-01-20",
      category: "filing",
    },
  ])

  const toggleTaskStatus = (taskId: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, status: task.status === "completed" ? "pending" : "completed" } : task,
      ),
    )
  }

  const getStatusIcon = (status: Task["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "in-progress":
        return <Clock className="w-4 h-4 text-blue-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-orange-500" />
    }
  }

  const getCategoryIcon = (category: Task["category"]) => {
    switch (category) {
      case "document":
        return <FileText className="w-4 h-4" />
      case "consultation":
        return <MessageSquare className="w-4 h-4" />
      case "research":
        return <Scale className="w-4 h-4" />
      case "filing":
        return <Calendar className="w-4 h-4" />
    }
  }

  const getPriorityColor = (priority: Task["priority"]) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      default:
        return "bg-green-100 text-green-800 border-green-200"
    }
  }

  const pendingTasks = tasks.filter((task) => task.status !== "completed")
  const completedTasks = tasks.filter((task) => task.status === "completed")

  if (isMinimized) {
    return (
      <div className="fixed right-4 top-4 z-50">
        <Button
          onClick={() => setIsMinimized(false)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          size="sm"
        >
          <Maximize2 className="w-4 h-4 mr-2" />
          Tasks ({pendingTasks.length})
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed right-4 top-4 z-50 w-80">
      <Card className="bg-white/95 backdrop-blur-sm border-white/20 shadow-2xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Scale className="w-5 h-5 text-blue-600" />
              Legal Task Manager
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMinimized(true)}
              className="h-8 w-8 p-0 hover:bg-gray-100"
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex gap-2 text-sm text-gray-600">
            <span>{pendingTasks.length} pending</span>
            <span>•</span>
            <span>{completedTasks.length} completed</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScrollArea className="h-96">
            <div className="space-y-3">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-3 rounded-lg border transition-all duration-200 ${
                    task.status === "completed"
                      ? "bg-gray-50 border-gray-200 opacity-75"
                      : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={task.status === "completed"}
                      onCheckedChange={() => toggleTaskStatus(task.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getCategoryIcon(task.category)}
                        <h4
                          className={`font-medium text-sm ${
                            task.status === "completed" ? "line-through text-gray-500" : "text-gray-900"
                          }`}
                        >
                          {task.title}
                        </h4>
                      </div>
                      <p className={`text-xs mb-2 ${task.status === "completed" ? "text-gray-400" : "text-gray-600"}`}>
                        {task.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(task.status)}
                          <Badge variant="outline" className={`text-xs ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </Badge>
                        </div>
                        {task.dueDate && (
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          <Button
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Task
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
