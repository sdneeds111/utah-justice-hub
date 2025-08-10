"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, FileText, X, CheckCircle, AlertCircle } from "lucide-react"
import { createClient } from "@/lib/supabase"

interface DocumentUploadProps {
  onUploadComplete: (url: string) => void
  maxSize?: number // in MB
  acceptedTypes?: string[]
}

export function DocumentUpload({
  onUploadComplete,
  maxSize = 10,
  acceptedTypes = [".pdf", ".doc", ".docx", ".txt"],
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (!file) return

      // Validate file size
      if (file.size > maxSize * 1024 * 1024) {
        setError(`File size must be less than ${maxSize}MB`)
        return
      }

      setUploading(true)
      setError(null)
      setUploadProgress(0)

      try {
        // Create unique filename
        const fileExt = file.name.split(".").pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
        const filePath = `user-uploads/${fileName}`

        // Upload to Supabase Storage
        const { data, error: uploadError } = await supabase.storage.from("user-uploads").upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        })

        if (uploadError) {
          throw uploadError
        }

        // Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from("user-uploads").getPublicUrl(filePath)

        setUploadedFile(file.name)
        onUploadComplete(publicUrl)
        setUploadProgress(100)
      } catch (error) {
        console.error("Upload error:", error)
        setError("Failed to upload file. Please try again.")
      } finally {
        setUploading(false)
      }
    },
    [maxSize, onUploadComplete, supabase],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    disabled: uploading,
  })

  const clearUpload = () => {
    setUploadedFile(null)
    setError(null)
    setUploadProgress(0)
    onUploadComplete("")
  }

  return (
    <div className="space-y-4">
      {!uploadedFile ? (
        <Card>
          <CardContent className="p-6">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
              } ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload a Document</h3>
              <p className="text-gray-600 mb-4">
                {isDragActive ? "Drop your file here..." : "Drag & drop a file here, or click to select"}
              </p>
              <p className="text-sm text-gray-500">
                Supported formats: {acceptedTypes.join(", ")} • Max size: {maxSize}MB
              </p>
              {!isDragActive && (
                <Button variant="outline" className="mt-4 bg-transparent" disabled={uploading}>
                  Choose File
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileText className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{uploadedFile}</p>
                  <p className="text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Upload complete
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={clearUpload}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {uploading && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Uploading...</span>
            <span className="text-gray-600">{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} className="h-2" />
        </div>
      )}

      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">{error}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
