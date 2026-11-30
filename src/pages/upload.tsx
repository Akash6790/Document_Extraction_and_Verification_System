import { useState } from "react"
import { Upload as UploadIcon, File, X, CheckCircle2 } from "lucide-react"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { cn } from "../lib/utils"

export default function UploadPage() {
    const [file, setFile] = useState<File | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [uploading, setUploading] = useState(false)

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = () => {
        setIsDragging(false)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0])
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleUpload = async () => {
        if (!file) return
        setUploading(true)
        // Simulate upload delay
        setTimeout(() => {
            setUploading(false)
            alert("File uploaded successfully! (Simulation)")
        }, 2000)
    }

    return (
        <div className="mx-auto max-w-2xl space-y-8">
            <div className="space-y-2 text-center">
                <h2 className="text-3xl font-bold tracking-tight">Upload Document</h2>
                <p className="text-muted-foreground">
                    Upload a clear image of your Aadhaar or PAN card for verification.
                </p>
            </div>

            <Card>
                <CardContent className="p-6">
                    <div
                        className={cn(
                            "flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 transition-colors",
                            isDragging
                                ? "border-primary bg-primary/5"
                                : "border-muted-foreground/25 hover:border-primary/50"
                        )}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <div className="mb-4 rounded-full bg-primary/10 p-4">
                            <UploadIcon className="h-8 w-8 text-primary" />
                        </div>
                        <h3 className="mb-2 text-lg font-semibold">
                            Drag & drop your file here
                        </h3>
                        <p className="mb-4 text-sm text-muted-foreground">
                            or click to browse from your computer
                        </p>
                        <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                        />
                        <Button asChild variant="secondary">
                            <label htmlFor="file-upload" className="cursor-pointer">
                                Select File
                            </label>
                        </Button>
                        <p className="mt-4 text-xs text-muted-foreground">
                            Supported formats: JPEG, PNG, PDF (Max 5MB)
                        </p>
                    </div>

                    {file && (
                        <div className="mt-6 rounded-lg border bg-card p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="rounded-full bg-primary/10 p-2">
                                        <File className="h-4 w-4 text-primary" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">{file.name}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {(file.size / 1024 / 1024).toFixed(2)} MB
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setFile(null)}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}

                    <div className="mt-6 flex justify-end">
                        <Button
                            onClick={handleUpload}
                            disabled={!file || uploading}
                            className="w-full sm:w-auto"
                        >
                            {uploading ? "Processing..." : "Verify Document"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
