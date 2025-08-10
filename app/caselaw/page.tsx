"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Search,
  Filter,
  Calendar,
  Scale,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  AlertCircle,
  BookOpen,
} from "lucide-react"
import { database } from "@/lib/database"
import { CaseViewer } from "@/components/case-viewer"

export default function CaseLawPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [recentCases, setRecentCases] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedCase, setSelectedCase] = useState<any>(null)
  const [showCaseViewer, setShowCaseViewer] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    const fetchRecentCases = async () => {
      try {
        const result = await database.caselaw.getRecentCases(6)
        if (result.data) {
          setRecentCases(result.data)
        }
      } catch (error) {
        console.error("Error fetching recent cases:", error)
      }
    }

    fetchRecentCases()
  }, [])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setLoading(true)
    try {
      const filters = statusFilter !== "all" ? { status: statusFilter } : undefined
      const result = await database.caselaw.search(searchQuery, filters)
      if (result.data) {
        setSearchResults(result.data)
      }
    } catch (error) {
      console.error("Error searching cases:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCaseClick = (case_: any) => {
    setSelectedCase(case_)
    setShowCaseViewer(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "good":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Good Law
          </Badge>
        )
      case "questioned":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Questioned
          </Badge>
        )
      case "overturned":
        return (
          <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            Overturned
          </Badge>
        )
      case "limited":
        return (
          <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">
            <Clock className="w-3 h-3 mr-1" />
            Limited
          </Badge>
        )
      default:
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Good Law
          </Badge>
        )
    }
  }

  const getStatusAlert = (case_: any) => {
    const stillGoodLaw = case_.stillGoodLaw || case_.still_good_law_data || { status: "good" }

    if (stillGoodLaw.status === "overturned") {
      return (
        <Alert className="border-red-200 bg-red-50 mb-4">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>Warning:</strong> This case has been overturned and is no longer valid precedent.
          </AlertDescription>
        </Alert>
      )
    }

    if (stillGoodLaw.status === "questioned") {
      return (
        <Alert className="border-yellow-200 bg-yellow-50 mb-4">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <strong>Caution:</strong> This case's precedential value has been questioned by subsequent decisions.
          </AlertDescription>
        </Alert>
      )
    }

    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Scale className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Utah Case Law Search</h1>
              <p className="text-gray-600">Search Utah Supreme Court and Court of Appeals decisions</p>
            </div>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search cases by title, citation, or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48 h-12">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Legal Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cases</SelectItem>
                  <SelectItem value="good">Good Law Only</SelectItem>
                  <SelectItem value="questioned">Questioned</SelectItem>
                  <SelectItem value="overturned">Overturned</SelectItem>
                  <SelectItem value="limited">Limited</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" size="lg" disabled={loading} className="h-12 px-8">
                {loading ? "Searching..." : "Search"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Search Results ({searchResults.length})</h2>
            <div className="space-y-4">
              {searchResults.map((case_) => {
                const stillGoodLaw = case_.stillGoodLaw || case_.still_good_law_data || { status: "good" }
                return (
                  <Card key={case_.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      {getStatusAlert(case_)}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <button
                            onClick={() => handleCaseClick(case_)}
                            className="text-left hover:text-blue-600 transition-colors"
                          >
                            <h3 className="text-lg font-semibold mb-2">{case_.title}</h3>
                          </button>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <span className="font-medium">{case_.citation}</span>
                            <span>{case_.court}</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {case_.date || case_.date_decided}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mb-3">
                            {getStatusBadge(stillGoodLaw.status)}
                            <Badge variant="outline">{case_.area || case_.legal_area}</Badge>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-4 line-clamp-3">{case_.summary}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-2">
                          {case_.keywords &&
                            case_.keywords.slice(0, 3).map((keyword: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => handleCaseClick(case_)}>
                          <BookOpen className="w-4 h-4 mr-2" />
                          View Case
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="space-y-4 mb-12">
            <h2 className="text-2xl font-bold mb-6">Searching...</h2>
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Recent Cases */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Recent Decisions</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {recentCases.map((case_) => {
              const stillGoodLaw = case_.stillGoodLaw || case_.still_good_law_data || { status: "good" }
              return (
                <Card key={case_.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-lg leading-tight">{case_.title}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="font-medium">{case_.citation}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {case_.date || case_.date_decided}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      {getStatusBadge(stillGoodLaw.status)}
                      <Badge variant="outline">{case_.area || case_.legal_area}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {stillGoodLaw.status !== "good" && (
                      <Alert
                        className={`mb-3 ${
                          stillGoodLaw.status === "overturned"
                            ? "border-red-200 bg-red-50"
                            : "border-yellow-200 bg-yellow-50"
                        }`}
                      >
                        <AlertCircle
                          className={`h-4 w-4 ${
                            stillGoodLaw.status === "overturned" ? "text-red-600" : "text-yellow-600"
                          }`}
                        />
                        <AlertDescription
                          className={stillGoodLaw.status === "overturned" ? "text-red-800" : "text-yellow-800"}
                        >
                          {stillGoodLaw.status === "overturned"
                            ? "This case has been overturned"
                            : "This case's precedential value has been questioned"}
                        </AlertDescription>
                      </Alert>
                    )}
                    <CardDescription className="mb-4 line-clamp-3">{case_.summary}</CardDescription>
                    <Button variant="outline" size="sm" onClick={() => handleCaseClick(case_)} className="w-full">
                      <BookOpen className="w-4 h-4 mr-2" />
                      View Full Case
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </div>

      {/* Case Viewer Dialog */}
      <CaseViewer case_={selectedCase} open={showCaseViewer} onOpenChange={setShowCaseViewer} />
    </div>
  )
}
