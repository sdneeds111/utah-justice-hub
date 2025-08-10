"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Download, FileText, Clock, Star, Filter } from "lucide-react"
import { database, type LegalForm } from "@/lib/database"
import { TaskManager } from "@/components/task-manager"

export default function FormsResourcesPage() {
  const router = useRouter()
  const [forms, setForms] = useState<LegalForm[]>([])
  const [filteredForms, setFilteredForms] = useState<LegalForm[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [formsData, categoriesData] = await Promise.all([database.getForms(), database.getCategories()])

        setForms(formsData)
        setFilteredForms(formsData)
        setCategories(["All", ...categoriesData])
      } catch (error) {
        console.error("Error loading forms data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  useEffect(() => {
    const filterForms = async () => {
      if (searchQuery || selectedCategory !== "All") {
        const results = await database.searchForms(searchQuery, selectedCategory)
        setFilteredForms(results)
      } else {
        setFilteredForms(forms)
      }
    }

    filterForms()
  }, [searchQuery, selectedCategory, forms])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Search is handled by useEffect
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-800"
      case "Medium":
        return "bg-yellow-100 text-yellow-800"
      case "Hard":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const featuredForms = filteredForms.slice(0, 3)
  const allForms = filteredForms

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Content */}
      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Legal Forms & Resources</h1>
            <p className="text-xl text-gray-600">
              Access Utah legal forms with step-by-step guidance and fillable options.
            </p>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search forms... (e.g., 'divorce', 'custody', 'eviction')"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </form>
          </div>

          {/* Featured Forms */}
          {!searchQuery && selectedCategory === "All" && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Forms</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredForms.map((form) => (
                  <Card key={form.id} className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md">
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between">
                        <div className="p-3 bg-indigo-100 rounded-lg">
                          <FileText className="w-6 h-6 text-indigo-600" />
                        </div>
                        <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        {form.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 mb-4">{form.description}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Badge variant="secondary">{form.category}</Badge>
                        <Badge className={getDifficultyColor(form.difficulty)}>{form.difficulty}</Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                        <Clock className="w-4 h-4" />
                        <span>{form.estimatedTime}</span>
                      </div>
                      <div className="flex gap-2">
                        {form.fillableUrl && (
                          <Button
                            onClick={() => router.push(form.fillableUrl!)}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                          >
                            Fill Online
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          onClick={() => window.open(form.downloadUrl, "_blank")}
                          className="flex-1"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* All Forms */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {searchQuery || selectedCategory !== "All" ? "Search Results" : "All Forms"}
              </h2>
              <span className="text-gray-500">
                {filteredForms.length} form{filteredForms.length !== 1 ? "s" : ""} found
              </span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-6 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-4 bg-gray-200 rounded mb-4"></div>
                      <div className="h-8 bg-gray-200 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredForms.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No forms found</h3>
                <p className="text-gray-600">Try adjusting your search terms or category filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allForms.map((form) => (
                  <Card key={form.id} className="group hover:shadow-lg transition-all duration-300 border-0 shadow-md">
                    <CardHeader className="pb-4">
                      <div className="p-3 bg-gray-100 rounded-lg w-fit">
                        <FileText className="w-6 h-6 text-gray-600" />
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
                        {form.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 mb-4">{form.description}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        <Badge variant="secondary">{form.category}</Badge>
                        <Badge className={getDifficultyColor(form.difficulty)}>{form.difficulty}</Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                        <Clock className="w-4 h-4" />
                        <span>{form.estimatedTime}</span>
                      </div>
                      <div className="flex gap-2">
                        {form.fillableUrl && (
                          <Button
                            onClick={() => router.push(form.fillableUrl!)}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                          >
                            Fill Online
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          onClick={() => window.open(form.downloadUrl, "_blank")}
                          className="flex-1"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Task Manager Sidebar */}
      <TaskManager variant="sidebar" />
    </div>
  )
}
