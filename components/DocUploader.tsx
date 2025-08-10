"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, FileText, X } from "lucide-react"

interface DocUploaderProps {
  onUpload: (content: string) => void
}

export function DocUploader({ onUpload }: DocUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)

  const handleFileUpload = async (file: File) => {
    if (file.type === "text/plain" || file.type === "application/pdf") {
      const content = await file.text()
      setUploadedFile(file.name)
      onUpload(content)
    } else {
      alert("Please upload a text file or PDF")
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  const clearFile = () => {
    setUploadedFile(null)
    onUpload("")
  }

  return (
    <div className="w-full">
      {!uploadedFile ? (
        <Card
          className={`border-2 border-dashed transition-colors ${
            isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300"
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <CardContent className="p-6 text-center">
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600 mb-2">Upload a legal document for analysis</p>
            <p className="text-xs text-gray-500 mb-4">Drag and drop or click to select (PDF, TXT)</p>
            <Button variant="outline" size="sm" asChild>
              <label className="cursor-pointer">
                <input type="file" accept=".txt,.pdf" onChange={handleFileSelect} className="hidden" />
                Choose File
              </label>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">{uploadedFile}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={clearFile}>
              <X className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
