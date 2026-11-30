import { Link } from "react-router-dom"
import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { FileCheck, ShieldCheck, Zap } from "lucide-react"

export default function Home() {
    return (
        <div className="flex flex-col min-h-screen">
            {/* Header */}
            {/* Header removed to avoid duplication with Navbar */}

            <div className="flex-1 flex flex-col items-center justify-center space-y-12 py-16 text-center bg-slate-50 px-4">
                <div className="space-y-6 max-w-3xl">
                    <div className="inline-block px-4 py-1.5 bg-blue-100 text-[#003366] rounded-full text-sm font-semibold mb-2">
                        Trusted by 500+ Institutions
                    </div>
                    <h1 className="text-5xl font-extrabold tracking-tight lg:text-6xl text-slate-900 leading-tight">
                        Automated <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#003366] to-blue-600">Document Verification</span>
                    </h1>
                    <p className="mx-auto max-w-[700px] text-slate-600 md:text-xl leading-relaxed">
                        Securely upload and verify student documents with our AI-powered system.
                        Instant extraction and validation against official records.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md justify-center">
                    <Button asChild size="lg" className="bg-[#003366] hover:bg-[#002244] text-white text-lg h-12 px-8 shadow-lg shadow-blue-900/20 transform hover:-translate-y-0.5 transition-all duration-200">
                        <Link to="/login">Get Started</Link>
                    </Button>
                </div>

                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 pt-12 max-w-6xl w-full">
                    <Card className="border-0 shadow-lg hover:-translate-y-1 transition-transform duration-300">
                        <CardHeader className="pb-2">
                            <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center text-[#003366] mb-4">
                                <Zap className="h-7 w-7" />
                            </div>
                            <CardTitle className="text-xl">Instant Extraction</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription className="text-base">
                                AI extracts data from Aadhaar and PAN cards in seconds with 99% accuracy.
                            </CardDescription>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-blue-50 to-transparent -mr-10 -mt-10 rounded-full"></div>
                        <CardHeader className="pb-2">
                            <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center text-green-700 mb-4">
                                <ShieldCheck className="h-7 w-7" />
                            </div>
                            <CardTitle className="text-xl">Secure Validation</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription className="text-base">
                                Cross-reference extracted data with official student records securely.
                            </CardDescription>
                        </CardContent>
                    </Card>
                    <Card className="border-0 shadow-lg hover:-translate-y-1 transition-transform duration-300">
                        <CardHeader className="pb-2">
                            <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700 mb-4">
                                <FileCheck className="h-7 w-7" />
                            </div>
                            <CardTitle className="text-xl">Detailed Reports</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CardDescription className="text-base">
                                Get comprehensive verification status and confidence scores for compliance.
                            </CardDescription>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm">
                <p>&copy; 2025 Govt. Document Verification Portal. All rights reserved.</p>
            </footer>
        </div>
    )
}
