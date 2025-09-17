import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileUpload } from "@/components/ui/file-upload";
import { 
  GraduationCap, 
  MapPin, 
  Upload, 
  FileText, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  Building2,
  Calendar,
  IndianRupee
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Student, Application } from "@shared/schema";

export default function StudentDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch student profile
  const { data: profile } = useQuery<Student>({
    queryKey: ["/api/student/profile"],
  });

  // Fetch recommendations
  const { data: recommendations = [] } = useQuery<any[]>({
    queryKey: ["/api/student/recommendations"],
  });

  // Fetch applications
  const { data: applications = [] } = useQuery<Application[]>({
    queryKey: ["/api/student/applications"],
  });

  // Profile update mutation
  const profileMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/student/profile", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/student/profile"] });
      toast({ title: "Profile updated successfully!" });
    },
  });

  // Application mutation
  const applyMutation = useMutation({
    mutationFn: async (internshipId: string) => {
      const res = await apiRequest("POST", "/api/student/apply", { internshipId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/student/applications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/student/recommendations"] });
      toast({ title: "Application submitted successfully!" });
    },
  });

  const [profileForm, setProfileForm] = useState({
    college: profile?.college || "",
    location: profile?.location || "",
    skills: profile?.skills?.join(", ") || "",
    gpa: profile?.gpa || "",
  });

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      setProfileForm({
        college: profile.college || "",
        location: profile.location || "",
        skills: profile.skills?.join(", ") || "",
        gpa: profile.gpa || "",
      });
    }
  }, [profile]);

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    profileMutation.mutate({
      ...profileForm,
      skills: profileForm.skills.split(",").map(s => s.trim()).filter(Boolean),
    });
  };

  const handleApply = (internshipId: string) => {
    applyMutation.mutate(internshipId);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "selected":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "rejected":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "selected":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const profileCompleteness = profile?.profileCompleteness || 0;
  const appliedCount = applications.length;
  const selectedCount = applications.filter((app: any) => app.status === "selected").length;
  const pendingCount = applications.filter((app: any) => app.status === "pending").length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center">
                <span className="font-semibold text-primary-foreground" data-testid="text-user-initials">
                  {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-xl font-semibold" data-testid="text-user-name">{user?.name}</h1>
                <p className="text-primary-foreground/80" data-testid="text-user-details">
                  {profile?.college ? `${profile.college} • ` : ''}Student Dashboard
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-primary-foreground/80">Profile Completeness</p>
                <div className="flex items-center space-x-2">
                  <Progress value={profileCompleteness} className="w-32" />
                  <span className="font-semibold" data-testid="text-profile-completeness">{profileCompleteness}%</span>
                </div>
              </div>
              <Button 
                variant="secondary" 
                onClick={() => logoutMutation.mutate()}
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="profile" data-testid="tab-profile">Profile</TabsTrigger>
            <TabsTrigger value="recommendations" data-testid="tab-recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="applications" data-testid="tab-applications">Applications</TabsTrigger>
            <TabsTrigger value="ats" data-testid="tab-ats">ATS Checker</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Applications</p>
                      <p className="text-2xl font-bold" data-testid="text-applications-count">{appliedCount}</p>
                    </div>
                    <FileText className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Selected</p>
                      <p className="text-2xl font-bold text-green-600" data-testid="text-selected-count">{selectedCount}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Pending</p>
                      <p className="text-2xl font-bold text-yellow-600" data-testid="text-pending-count">{pendingCount}</p>
                    </div>
                    <Clock className="h-8 w-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Avg Match</p>
                      <p className="text-2xl font-bold text-purple-600" data-testid="text-avg-match">
                        {recommendations.length > 0 ? 
                          Math.round(recommendations.reduce((acc: number, rec: any) => acc + rec.matchScore, 0) / recommendations.length) 
                          : 0}%
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle>Top AI Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                {recommendations.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Complete your profile to get AI-powered recommendations</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recommendations.slice(0, 3).map((rec: any) => (
                      <Card key={rec.internship.id} className="border-l-4 border-l-primary">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-1" data-testid={`text-internship-title-${rec.internship.id}`}>
                                {rec.internship.title}
                              </h3>
                              <p className="text-muted-foreground mb-2" data-testid={`text-internship-company-${rec.internship.id}`}>
                                {rec.internship.industryId} • {rec.internship.location}
                              </p>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                <span><Calendar className="w-4 h-4 inline mr-1" />{rec.internship.duration}</span>
                                <span><IndianRupee className="w-4 h-4 inline mr-1" />{rec.internship.stipend}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge className="mb-2" data-testid={`badge-match-score-${rec.internship.id}`}>
                                {rec.matchScore}% Match
                              </Badge>
                              <br />
                              <Button 
                                size="sm"
                                onClick={() => handleApply(rec.internship.id)}
                                disabled={applyMutation.isPending}
                                data-testid={`button-apply-${rec.internship.id}`}
                              >
                                Apply Now
                              </Button>
                            </div>
                          </div>
                          {rec.aiAnalysis && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                              <p className="text-sm text-green-700" data-testid={`text-ai-analysis-${rec.internship.id}`}>
                                <strong>AI Analysis:</strong> {rec.aiAnalysis}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Complete Your Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="college">College/University</Label>
                      <Input
                        id="college"
                        placeholder="Enter your college name"
                        value={profileForm.college}
                        onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
                        data-testid="input-college"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        placeholder="Enter your location"
                        value={profileForm.location}
                        onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                        data-testid="input-location"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gpa">GPA/Percentage</Label>
                      <Input
                        id="gpa"
                        placeholder="Enter your GPA or percentage"
                        value={profileForm.gpa}
                        onChange={(e) => setProfileForm({ ...profileForm, gpa: e.target.value })}
                        data-testid="input-gpa"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="skills">Skills (comma-separated)</Label>
                      <Textarea
                        id="skills"
                        placeholder="e.g., React, Node.js, Python, Machine Learning"
                        value={profileForm.skills}
                        onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                        data-testid="textarea-skills"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={profileMutation.isPending}
                    data-testid="button-update-profile"
                  >
                    {profileMutation.isPending ? "Updating..." : "Update Profile"}
                  </Button>
                </form>

                <Separator className="my-6" />

                {/* Resume Upload */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Resume Upload</h3>
                  <FileUpload />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>AI-Powered Internship Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                {recommendations.length === 0 ? (
                  <div className="text-center py-12">
                    <GraduationCap className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Recommendations Yet</h3>
                    <p className="text-muted-foreground">Complete your profile and add skills to get personalized recommendations</p>
                    <Button 
                      className="mt-4"
                      onClick={() => setActiveTab("profile")}
                      data-testid="button-complete-profile"
                    >
                      Complete Profile
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recommendations.map((rec: any) => (
                      <Card key={rec.internship.id} className="border-l-4 border-l-primary">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-2" data-testid={`text-rec-title-${rec.internship.id}`}>
                                {rec.internship.title}
                              </h3>
                              <p className="text-muted-foreground mb-2" data-testid={`text-rec-company-${rec.internship.id}`}>
                                <Building2 className="w-4 h-4 inline mr-1" />
                                Company • {rec.internship.location}
                              </p>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                                <span><Calendar className="w-4 h-4 inline mr-1" />{rec.internship.duration}</span>
                                <span><IndianRupee className="w-4 h-4 inline mr-1" />{rec.internship.stipend}</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {rec.internship.requiredSkills?.map((skill: string, index: number) => (
                                  <Badge key={index} variant="outline">{skill}</Badge>
                                ))}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge 
                                className={`mb-3 ${rec.matchScore >= 80 ? 'bg-green-100 text-green-800' : rec.matchScore >= 60 ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}
                                data-testid={`badge-rec-score-${rec.internship.id}`}
                              >
                                {rec.matchScore}% Match
                              </Badge>
                              <br />
                              <Button 
                                onClick={() => handleApply(rec.internship.id)}
                                disabled={applyMutation.isPending || applications.some((app: any) => app.internshipId === rec.internship.id)}
                                data-testid={`button-rec-apply-${rec.internship.id}`}
                              >
                                {applications.some((app: any) => app.internshipId === rec.internship.id) ? "Applied" : "Apply Now"}
                              </Button>
                            </div>
                          </div>
                          
                          <div className="mb-4">
                            <p className="text-sm text-muted-foreground mb-2">Description:</p>
                            <p className="text-sm" data-testid={`text-rec-description-${rec.internship.id}`}>
                              {rec.internship.description}
                            </p>
                          </div>

                          {rec.aiAnalysis && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                              <p className="text-sm text-blue-700" data-testid={`text-rec-analysis-${rec.internship.id}`}>
                                <strong>AI Analysis:</strong> {rec.aiAnalysis}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="applications" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>My Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {applications.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Applications Yet</h3>
                    <p className="text-muted-foreground">Start applying to internships to track your progress here</p>
                    <Button 
                      className="mt-4"
                      onClick={() => setActiveTab("recommendations")}
                      data-testid="button-view-recommendations"
                    >
                      View Recommendations
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.map((app: any) => (
                      <Card key={app.id}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-2" data-testid={`text-app-title-${app.id}`}>
                                Internship Application #{app.id.slice(-8)}
                              </h3>
                              <p className="text-muted-foreground mb-2" data-testid={`text-app-date-${app.id}`}>
                                Applied on: {new Date(app.appliedAt).toLocaleDateString()}
                              </p>
                              {app.matchScore && (
                                <p className="text-sm text-muted-foreground" data-testid={`text-app-match-${app.id}`}>
                                  Match Score: {app.matchScore}%
                                </p>
                              )}
                            </div>
                            <div className="flex items-center space-x-2">
                              {getStatusIcon(app.status)}
                              <Badge className={getStatusColor(app.status)} data-testid={`badge-app-status-${app.id}`}>
                                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                              </Badge>
                            </div>
                          </div>

                          {app.aiAnalysis && (
                            <div className="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-3">
                              <p className="text-sm text-gray-700" data-testid={`text-app-analysis-${app.id}`}>
                                <strong>AI Analysis:</strong> {app.aiAnalysis}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ats" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>ATS Resume Compatibility Checker</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                    <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Upload Your Resume</h3>
                    <p className="text-muted-foreground mb-4">
                      Upload your resume (PDF/Word) to check ATS compatibility
                    </p>
                    <Button data-testid="button-upload-resume">
                      <Upload className="w-4 h-4 mr-2" />
                      Choose File
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job-requirements">Job Requirements (Optional)</Label>
                    <Textarea
                      id="job-requirements"
                      placeholder="Paste job requirements here to get targeted compatibility analysis..."
                      rows={4}
                      data-testid="textarea-job-requirements"
                    />
                  </div>

                  <Button className="w-full" data-testid="button-analyze-resume">
                    <FileText className="w-4 h-4 mr-2" />
                    Analyze Resume Compatibility
                  </Button>

                  {/* Placeholder for ATS results */}
                  <div className="border border-border rounded-lg p-6 bg-muted/30">
                    <h4 className="font-semibold mb-4">ATS Analysis Results will appear here</h4>
                    <p className="text-muted-foreground text-sm">
                      Upload your resume and job requirements to get detailed compatibility analysis, 
                      keyword matching scores, and specific improvement suggestions.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
