import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  GraduationCap, 
  Building2, 
  Shield, 
  Brain, 
  FileText, 
  BarChart3,
  Users,
  TrendingUp,
  Target,
  Key,
  Database
} from "lucide-react";

export default function LandingPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user) {
      // Redirect based on user role
      switch (user.role) {
        case "student":
          setLocation("/student");
          break;
        case "industry":
          setLocation("/industry");
          break;
        case "admin":
          setLocation("/admin");
          break;
      }
    }
  }, [user, setLocation]);

  const handleRoleSelection = (role: string) => {
    setLocation(`/auth?role=${role}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-b border-border z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <GraduationCap className="text-primary text-2xl" />
              <span className="font-bold text-xl text-foreground">SIAS</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-muted-foreground hover:text-foreground">Features</a>
              <a href="#dashboards" className="text-muted-foreground hover:text-foreground">Dashboards</a>
              <a href="#about" className="text-muted-foreground hover:text-foreground">About</a>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                onClick={() => setLocation("/auth")}
                data-testid="button-login"
              >
                Login
              </Button>
              <Button 
                onClick={() => setLocation("/auth")}
                data-testid="button-register"
              >
                Register
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="bg-primary/10 rounded-full p-6">
                <Brain className="text-primary text-6xl" />
              </div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-6">
              Smart Internship<br />
              <span className="text-primary">Allocation System</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Fair & Smart Internship Allocation for Every Student. 
              AI-powered matching system ensuring transparent, unbiased internship allocation across all backgrounds.
            </p>
            
            {/* Role Selection Cards */}
            <div className="grid md:grid-cols-3 gap-6 mt-12 max-w-4xl mx-auto">
              {/* Student Card */}
              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleRoleSelection("student")}>
                <CardContent className="p-8">
                  <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <GraduationCap className="text-blue-600 text-2xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Student</h3>
                  <p className="text-muted-foreground mb-6">Find AI-matched internships, track applications, and get personalized recommendations</p>
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    data-testid="button-register-student"
                  >
                    Register as Student
                  </Button>
                </CardContent>
              </Card>

              {/* Industry Card */}
              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleRoleSelection("industry")}>
                <CardContent className="p-8">
                  <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Building2 className="text-purple-600 text-2xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Industry</h3>
                  <p className="text-muted-foreground mb-6">Post internships, discover top talent, and manage candidate selection efficiently</p>
                  <Button 
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    data-testid="button-register-industry"
                  >
                    Register as Company
                  </Button>
                </CardContent>
              </Card>

              {/* Admin Card */}
              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleRoleSelection("admin")}>
                <CardContent className="p-8">
                  <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <Shield className="text-green-600 text-2xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Admin</h3>
                  <p className="text-muted-foreground mb-6">Monitor allocations, ensure fairness, and analyze system performance metrics</p>
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700"
                    data-testid="button-register-admin"
                  >
                    Admin Access
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Powerful Features</h2>
            <p className="text-xl text-muted-foreground">Everything you need for fair and efficient internship allocation</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-8">
                <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <Brain className="text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">AI-Powered Matching</h3>
                <p className="text-muted-foreground">Google Gemini API analyzes skills, experience, and requirements to provide optimal student-internship matches with detailed reasoning.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8">
                <div className="bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <FileText className="text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">ATS Resume Checker</h3>
                <p className="text-muted-foreground">Upload CV and job requirements to get compatibility scores with specific improvement suggestions for better matching.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8">
                <div className="bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <Target className="text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Fair Allocation</h3>
                <p className="text-muted-foreground">Ensures balanced distribution across urban/rural, state-wise, and gender demographics for equitable opportunities.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8">
                <div className="bg-yellow-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <BarChart3 className="text-yellow-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Real-time Analytics</h3>
                <p className="text-muted-foreground">Comprehensive dashboards showing allocation statistics, skill gaps, and placement trends with interactive charts.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8">
                <div className="bg-red-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <TrendingUp className="text-red-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Application Tracking</h3>
                <p className="text-muted-foreground">Complete visibility into application status with pending, selected, and rejected states for all stakeholders.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8">
                <div className="bg-indigo-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                  <Shield className="text-indigo-600" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Secure Authentication</h3>
                <p className="text-muted-foreground">JWT-based multi-role authentication system with encrypted passwords and secure session management.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* About PM Internship Scheme */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">About PM Internship Scheme</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              A revolutionary initiative to bridge the skill gap and provide equal opportunities for all students across India through AI-powered fair allocation.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Users className="text-blue-600 text-2xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Equal Opportunity</h3>
                <p className="text-muted-foreground">Ensuring fair distribution across urban, rural, and underrepresented communities.</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-8">
                <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="text-green-600 text-2xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Skill Development</h3>
                <p className="text-muted-foreground">Bridging industry skill gaps through targeted internship placements and development programs.</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-8">
                <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="text-purple-600 text-2xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Industry Partnership</h3>
                <p className="text-muted-foreground">Connecting students with leading companies for meaningful internship experiences.</p>
              </CardContent>
            </Card>
          </div>

          {/* Technical Requirements */}
          <Card>
            <CardContent className="p-8">
              <h3 className="text-2xl font-semibold mb-6 text-center">System Requirements for Local Setup</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold mb-4 flex items-center">
                    <Key className="text-yellow-600 mr-2" />
                    Required API Keys
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="font-medium text-yellow-800">Google Gemini API Key</p>
                      <p className="text-sm text-yellow-700 mt-1">Required for AI-powered student-internship matching and resume analysis</p>
                      <p className="text-xs text-yellow-600 mt-2">Get it from: <code>https://ai.google.dev/</code></p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="font-medium text-blue-800">JWT Secret Key</p>
                      <p className="text-sm text-blue-700 mt-1">Generate a secure random string for JWT token encryption</p>
                      <p className="text-xs text-blue-600 mt-2">Example: <code>openssl rand -base64 32</code></p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-4 flex items-center">
                    <Database className="text-green-600 mr-2" />
                    Database & Environment
                  </h4>
                  <div className="space-y-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="font-medium text-green-800">MongoDB Atlas</p>
                      <p className="text-sm text-green-700 mt-1">Free tier available for development and testing</p>
                      <p className="text-xs text-green-600 mt-2">Setup at: <code>https://cloud.mongodb.com/</code></p>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="font-medium text-purple-800">Environment Variables</p>
                      <p className="text-sm text-purple-700 mt-1">Configure .env file with all API keys and database connections</p>
                      <p className="text-xs text-purple-600 mt-2">Sample .env file included in project</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Setup Steps:</strong> 1) Clone repository 2) Install dependencies with <code>npm install</code> 
                  3) Configure environment variables 4) Run <code>npm run dev</code> for development mode
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <GraduationCap className="text-primary text-2xl" />
                <span className="font-bold text-xl">SIAS</span>
              </div>
              <p className="text-muted-foreground">Smart Internship Allocation System ensuring fair opportunities for all students.</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Students</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Find Internships</a></li>
                <li><a href="#" className="hover:text-foreground">Resume Builder</a></li>
                <li><a href="#" className="hover:text-foreground">Skill Assessment</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Companies</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Post Internships</a></li>
                <li><a href="#" className="hover:text-foreground">Find Talent</a></li>
                <li><a href="#" className="hover:text-foreground">Analytics</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground">Contact Us</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 Smart Internship Allocation System. Built for PM Internship Scheme.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
