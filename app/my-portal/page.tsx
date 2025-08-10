"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, MessageSquare, Clock, CheckCircle2, AlertCircle, Plus, Calendar, Download, Eye } from "lucide-react"
import { TaskManager } from "@/components/task-manager"

interface UserCase {
  id: string
  title: string
  type: string
  status: "active" | "pending" | "completed"
  lastUpdated: string
  nextDeadline?: string
  progress: number
}

interface SavedDocument {
  id: string
  title: string
  type: string
  savedDate: string
  category: string
}

interface ChatHistory {
  id: string
  question: string
  date: string
  category: string
}

export default function MyPortalPage() {
  const [cases, setCases] = useState<UserCase[]>([])
  const [documents, setDocuments] = useState<SavedDocument[]>([])
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([])

  useEffect(() => {
    // Load mock data
    setCases([
      {
        id: "1",
        title: "Divorce Proceedings",
        type: "Family Law",
        status: "active",
        lastUpdated: "2024-01-20",
        nextDeadline: "2024-02-15",
        progress: 65,
      },
      {
        id: "2",
        title: "Child Custody Modification",
        type: "Family Law",
        status: "pending",
        lastUpdated: "2024-01-18",
        nextDeadline: "2024-02-10",
        progress: 30,
      },
      {
        id: "3",
        title: "Small Claims Case",
        type: "Civil Law",
        status: "completed",
        lastUpdated: "2024-01-15",
        progress: 100,
      },
    ])

    setDocuments([
      {
        id: "1",
        title: "Petition for Divorce",
        type: "Legal Form",
        savedDate: "2024-01-20",
        category: "Family Law",
      },
      {
        id: "2",
        title: "Smith v. Jones Case",
        type: "Case Law",
        savedDate: "2024-01-19",
        category: "Property Rights",
      },
      {
        id: "3",
        title: "Child Custody Guidelines",
        type: "Resource",
        savedDate: "2024-01-18",
        category: "Family Law",
      },
    ])

    setChatHistory([
      {
        id: "1",
        question: "How do I file for divorce in Utah?",
        date: "2024-01-20",
        category: "Family Law",
      },
      {
        id: "2",
        question: "What are my rights as a tenant?",
        date: "2024-01-19",
        category: "Housing",
      },
      {
        id: "3",
        question: "How do I modify child custody?",
        date: "2024-01-18",
        category: "Family Law",
      },
    ])
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <Clock className="w-4 h-4" />
      case "pending":
        return <AlertCircle className="w-4 h-4" />
      case "completed":
        return <CheckCircle2 className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">My Legal Portal</h1>
            <p className="text-xl text-gray-600">Track your cases, documents, and legal progress in one place.</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Cases</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {cases.filter((c) => c.status === "active").length}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Saved Documents</p>
                    <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <Download className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">AI Conversations</p>
                    <p className="text-2xl font-bold text-gray-900">{chatHistory.length}</p>
                  </div>
                  <div className="p-3 bg-purple-100 rounded-full">
                    <MessageSquare className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Upcoming Deadlines</p>
                    <p className="text-2xl font-bold text-gray-900">{cases.filter((c) => c.nextDeadline).length}</p>
                  </div>
                  <div className="p-3 bg-orange-100 rounded-full">
                    <Calendar className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="cases" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="cases">My Cases</TabsTrigger>
              <TabsTrigger value="documents">Saved Documents</TabsTrigger>
              <TabsTrigger value="history">Chat History</TabsTrigger>
            </TabsList>

            {/* Cases Tab */}
            <TabsContent value="cases" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">My Cases</h2>
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="w-4 h-4 mr-2" />
                  New Case
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {cases.map((case_) => (
                  <Card key={case_.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-xl font-semibold text-gray-900 mb-2">{case_.title}</CardTitle>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <Badge variant="secondary">{case_.type}</Badge>
                            <Badge className={getStatusColor(case_.status)}>
                              {getStatusIcon(case_.status)}
                              <span className="ml-1 capitalize">{case_.status}</span>
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p>Updated: {new Date(case_.lastUpdated).toLocaleDateString()}</p>
                          {case_.nextDeadline && (
                            <p className="text-orange-600 font-medium">
                              Due: {new Date(case_.nextDeadline).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                          <span>Progress</span>
                          <span>{case_.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${case_.progress}%` }}
                          ></div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                        <Button variant="ghost" size="sm">
                          Update Status
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Documents Tab */}
            <TabsContent value="documents" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Saved Documents</h2>
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Export All
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documents.map((doc) => (
                  <Card key={doc.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-4">
                      <div className="p-3 bg-gray-100 rounded-lg w-fit">
                        <FileText className="w-6 h-6 text-gray-600" />
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900">{doc.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Type:</span>
                          <Badge variant="secondary">{doc.type}</Badge>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Category:</span>
                          <span className="text-gray-900">{doc.category}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Saved:</span>
                          <span className="text-gray-900">{new Date(doc.savedDate).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                        <Button variant="ghost" size="sm" className="flex-1">
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Chat History Tab */}
            <TabsContent value="history" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">AI Chat History</h2>
                <Button variant="outline">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  New Chat
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {chatHistory.map((chat) => (
                  <Card key={chat.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-2">{chat.question}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <Badge variant="secondary">{chat.category}</Badge>
                            <span>{new Date(chat.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Continue Chat
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Task Manager Sidebar */}
      <TaskManager variant="sidebar" />
    </div>
  )
}
