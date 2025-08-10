"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CheckCircle, Circle, Clock, AlertCircle, Plus, X, ChevronLeft, ChevronRight } from "lucide-react"

interface Task {
  id: string
  title: string
  description?: string
  status: "todo" | "in-progress" | "completed"
  priority: "low" | "medium" | "high"
  category: string
  createdAt: Date
  completedAt?: Date
}

const initialTasks: Task[] = [
  {
    id: "1",
    title: "Test AI chat functionality",
    description: "Verify AI responses are working correctly",
    status: "todo",
    priority: "high",
    category: "Testing",
    createdAt: new Date(),
  },
  {
    id: "2",
    title: "Run server actions",
    description: "Test all server-side functionality",
    status: "todo",
    priority: "medium",
    category: "Testing",
    createdAt: new Date(),
  },
  {
    id: "3",
    title: "Deploy to preview",
    description: "Deploy the application for testing",
    status: "todo",
    priority: "medium",
    category: "Deployment",
    createdAt: new Date(),
  },
  {
    id: "4",
    title: "Add realtime features",
    description: "Implement real-time updates",
    status: "todo",
    priority: "low",
    category: "Features",
    createdAt: new Date(),
  },
  {
    id: "5",
    title: "Fix database connection",
    description: "Resolve Supabase integration issues",
    status: "completed",
    priority: "high",
    category: "Database",
    createdAt: new Date(Date.now() - 86400000),
    completedAt: new Date(),
  },
  {
    id: "6",
    title: "Restore homepage functionality",
    description: "Fix search bar and popular questions",
    status: "completed",
    priority: "high",
    category: "UI/UX",
    createdAt: new Date(Date.now() - 86400000),
    completedAt: new Date(),
  },
]

export function TaskSidebar() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [filter, setFilter] = useState<"all" | "todo" | "in-progress" | "completed">("all")

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem("utah-justice-tasks")
    if (savedTasks) {
      try {
        const parsedTasks = JSON.parse(savedTasks).map((task: any) => ({
          ...task,
          createdAt: new Date(task.createdAt),
          completedAt: task.completedAt ? new Date(task.completedAt) : undefined,
        }))
        setTasks(parsedTasks)
      } catch (error) {
        console.error("Error loading tasks:", error)
      }
    }
  }, [])

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem("utah-justice-tasks", JSON.stringify(tasks))
  }, [tasks])

  const toggleTaskStatus = (taskId: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id === taskId) {
          const newStatus = task.status === "completed" ? "todo" : "completed"
          return {
            ...task,
            status: newStatus,
            completedAt: newStatus === "completed" ? new Date() : undefined,
          }
        }
        return task
      }),
    )
  }

  const addNewTask = () => {
    const title = prompt("Enter task title:")
    if (title) {
      const newTask: Task = {
        id: Date.now().toString(),
        title,
        status: "todo",
        priority: "medium",
        category: "General",
        createdAt: new Date(),
      }
      setTasks((prev) => [newTask, ...prev])
    }
  }

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true
    return task.status === filter
  })

  const completedCount = tasks.filter((task) => task.status === "completed").length
  const todoCount = tasks.filter((task) => task.status === "todo").length
  const inProgressCount = tasks.filter((task) => task.status === "in-progress").length

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "in-progress":
        return <Clock className="w-4 h-4 text-blue-600" />
      default:
        return <Circle className="w-4 h-4 text-gray-400" />
    }
  }

  if (isCollapsed) {
    return (
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsCollapsed(false)}
          className="rounded-l-lg rounded-r-none bg-white shadow-lg border-r-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white border-l shadow-lg z-40 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b bg-gray-50">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">Task Manager</h2>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={addNewTask} className="h-8 w-8 p-0">
              <Plus className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setIsCollapsed(true)} className="h-8 w-8 p-0">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-white rounded p-2">
            <div className="text-lg font-bold text-red-600">{todoCount}</div>
            <div className="text-xs text-gray-600">To Do</div>
          </div>
          <div className="bg-white rounded p-2">
            <div className="text-lg font-bold text-blue-600">{inProgressCount}</div>
            <div className="text-xs text-gray-600">In Progress</div>
          </div>
          <div className="bg-white rounded p-2">
            <div className="text-lg font-bold text-green-600">{completedCount}</div>
            <div className="text-xs text-gray-600">Done</div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-1 mt-3">
          {(["all", "todo", "in-progress", "completed"] as const).map((filterType) => (
            <Button
              key={filterType}
              variant={filter === filterType ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(filterType)}
              className="text-xs flex-1"
            >
              {filterType === "all"
                ? "All"
                : filterType === "todo"
                  ? "To Do"
                  : filterType === "in-progress"
                    ? "Progress"
                    : "Done"}
            </Button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No tasks found</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <Card key={task.id} className={`transition-all ${task.status === "completed" ? "opacity-75" : ""}`}>
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={task.status === "completed"}
                      onCheckedChange={() => toggleTaskStatus(task.id)}
                      className="mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getStatusIcon(task.status)}
                        <h4
                          className={`text-sm font-medium ${task.status === "completed" ? "line-through text-gray-500" : "text-gray-900"}`}
                        >
                          {task.title}
                        </h4>
                      </div>
                      {task.description && <p className="text-xs text-gray-600 mb-2">{task.description}</p>}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                          <Badge variant="secondary" className="text-xs">
                            {task.category}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteTask(task.id)}
                          className="h-6 w-6 p-0 text-gray-400 hover:text-red-600"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                      {task.completedAt && (
                        <p className="text-xs text-green-600 mt-1">Completed {task.completedAt.toLocaleDateString()}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Progress Bar */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm text-gray-600">
            {completedCount}/{tasks.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  )
}
