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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Building2, 
  Briefcase, 
  Users, 
  CheckCircle, 
  Star,
  Plus,
  Eye,
  UserCheck,
  UserX,
  Calendar,
  IndianRupee,
  MapPin,
  GraduationCap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Industry, Internship, Application } from "@shared/schema";

export default function IndustryDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch industry profile
  const { data: profile } = useQuery<Industry>({
    queryKey: ["/api/industry/profile"],
  });

  // Fetch company internships
  const { data: internships = [] } = useQuery<Internship[]>({
    queryKey: ["/api/industry/internships"],
  });

  // Profile update mutation
  const profileMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/industry/profile", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/industry/profile"] });
      toast({ title: "Profile updated successfully!" });
    },
  });

  // Create internship mutation
  const createInternshipMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/industry/internships", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/industry/internships"] });
      toast({ title: "Internship posted successfully!" });
      setInternshipForm({
        title: "",
        description: "",
        requiredSkills: "",
        duration: "",
        stipend: "",
        location: "",
      });
    },
  });

  // Update application status mutation
  const updateApplicationMutation = useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: string, status: string }) => {
      const res = await apiRequest("PATCH", `/api/industry/applications/${applicationId}`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/industry/internships"] });
      toast({ title: "Application status updated!" });
    },
  });

  const [profileForm, setProfileForm] = useState({
    companyName: profile?.companyName || "",
    location: profile?.location || "",
    industry: profile?.industry || "",
    description: profile?.description || "",
  });

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      setProfileForm({
        companyName: profile.companyName || "",
        location: profile.location || "",
        industry: profile.industry || "",
        description: profile.description || "",
      });
    }
  }, [profile]);

  const [internshipForm, setInternshipForm] = useState({
    title: "",
    description: "",
    requiredSkills: "",
    duration: "",
    stipend: "",
    location: "",
  });

  const [selectedInternship, setSelectedInternship] = useState<string | null>(null);

  // Fetch applications for selected internship
  const { data: applications = [] } = useQuery<Application[]>({
    queryKey: ["/api/industry/internships", selectedInternship, "applications"],
    enabled: !!selectedInternship,
  });

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    profileMutation.mutate(profileForm);
  };

  const handleCreateInternship = (e: React.FormEvent) => {
    e.preventDefault();
    createInternshipMutation.mutate({
      ...internshipForm,
      requiredSkills: internshipForm.requiredSkills.split(",").map(s => s.trim()).filter(Boolean),
    });
  };

  const handleApplicationStatusUpdate = (applicationId: string, status: string) => {
    updateApplicationMutation.mutate({ applicationId, status });
  };

  const totalInternships = internships.length;
  const activeInternships = internships.filter((i: any) => i.isActive).length;
  const totalApplications = applications.length;
  const selectedApplications = applications.filter((app: any) => app.status === "selected").length;
  const avgMatchScore = applications.length > 0 ? 
    Math.round(applications.reduce((acc: number, app: any) => acc + (app.matchScore || 0), 0) / applications.length) : 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-700 rounded-full flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-semibold" data-testid="text-company-name">
                  {profile?.companyName || user?.name}
                </h1>
                <p className="text-purple-200" data-testid="text-company-details">
                  {profile?.location ? `${profile.location} • ` : ''}Industry Dashboard
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                className="bg-purple-700 hover:bg-purple-800"
                onClick={() => setActiveTab("post-internship")}
                data-testid="button-post-internship"
              >
                <Plus className="w-4 h-4 mr-2" />
                Post Internship
              </Button>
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
            <TabsTrigger value="internships" data-testid="tab-internships">Internships</TabsTrigger>
            <TabsTrigger value="candidates" data-testid="tab-candidates">Candidates</TabsTrigger>
            <TabsTrigger value="post-internship" data-testid="tab-post-internship">Post New</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Active Postings</p>
                      <p className="text-2xl font-bold text-purple-600" data-testid="text-active-postings">
                        {activeInternships}
                      </p>
                    </div>
                    <Briefcase className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Applications</p>
                      <p className="text-2xl font-bold text-blue-600" data-testid="text-applications-received">
                        {totalApplications}
                      </p>
                    </div>
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Selected</p>
                      <p className="text-2xl font-bold text-green-600" data-testid="text-selected-candidates">
                        {selectedApplications}
                      </p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Avg Match Score</p>
                      <p className="text-2xl font-bold text-orange-600" data-testid="text-avg-match-score">
                        {avgMatchScore}%
                      </p>
                    </div>
                    <Star className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Internships */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Internship Postings</CardTitle>
              </CardHeader>
              <CardContent>
                {internships.length === 0 ? (
                  <div className="text-center py-8">
                    <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Internships Posted</h3>
                    <p className="text-muted-foreground">Start by posting your first internship</p>
                    <Button 
                      className="mt-4"
                      onClick={() => setActiveTab("post-internship")}
                      data-testid="button-post-first-internship"
                    >
                      Post Internship
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {internships.slice(0, 3).map((internship: any) => (
                      <Card key={internship.id} className="border-l-4 border-l-purple-500">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-1" data-testid={`text-internship-title-${internship.id}`}>
                                {internship.title}
                              </h3>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                                <span><Calendar className="w-4 h-4 inline mr-1" />{internship.duration}</span>
                                <span><IndianRupee className="w-4 h-4 inline mr-1" />{internship.stipend}</span>
                                <span><MapPin className="w-4 h-4 inline mr-1" />{internship.location}</span>
                              </div>
                              <div className="flex flex-wrap gap-1 mb-2">
                                {internship.requiredSkills?.slice(0, 3).map((skill: string, index: number) => (
                                  <Badge key={index} variant="outline" className="text-xs">{skill}</Badge>
                                ))}
                                {internship.requiredSkills?.length > 3 && (
                                  <Badge variant="outline" className="text-xs">+{internship.requiredSkills.length - 3} more</Badge>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge 
                                className={`mb-2 ${internship.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
                                data-testid={`badge-status-${internship.id}`}
                              >
                                {internship.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                              <br />
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  setSelectedInternship(internship.id);
                                  setActiveTab("candidates");
                                }}
                                data-testid={`button-view-candidates-${internship.id}`}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View Candidates
                              </Button>
                            </div>
                          </div>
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
                <CardTitle>Company Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="company-name">Company Name</Label>
                      <Input
                        id="company-name"
                        placeholder="Enter company name"
                        value={profileForm.companyName}
                        onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                        data-testid="input-company-name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        placeholder="Enter location"
                        value={profileForm.location}
                        onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                        data-testid="input-location"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="industry">Industry</Label>
                      <Input
                        id="industry"
                        placeholder="e.g., Technology, Finance, Healthcare"
                        value={profileForm.industry}
                        onChange={(e) => setProfileForm({ ...profileForm, industry: e.target.value })}
                        data-testid="input-industry"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="description">Company Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Brief description of your company"
                        value={profileForm.description}
                        onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                        rows={3}
                        data-testid="textarea-description"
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="internships" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Manage Internships</CardTitle>
              </CardHeader>
              <CardContent>
                {internships.length === 0 ? (
                  <div className="text-center py-12">
                    <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Internships Posted</h3>
                    <p className="text-muted-foreground">Create your first internship posting</p>
                    <Button 
                      className="mt-4"
                      onClick={() => setActiveTab("post-internship")}
                      data-testid="button-create-first-internship"
                    >
                      Create Internship
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {internships.map((internship: any) => (
                      <Card key={internship.id}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-2" data-testid={`text-manage-title-${internship.id}`}>
                                {internship.title}
                              </h3>
                              <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-2">
                                <span><Calendar className="w-4 h-4 inline mr-1" />{internship.duration}</span>
                                <span><IndianRupee className="w-4 h-4 inline mr-1" />{internship.stipend}</span>
                                <span><MapPin className="w-4 h-4 inline mr-1" />{internship.location}</span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-3" data-testid={`text-manage-description-${internship.id}`}>
                                {internship.description}
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {internship.requiredSkills?.map((skill: string, index: number) => (
                                  <Badge key={index} variant="outline">{skill}</Badge>
                                ))}
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge 
                                className={`mb-3 ${internship.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
                                data-testid={`badge-manage-status-${internship.id}`}
                              >
                                {internship.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                              <br />
                              <Button 
                                size="sm"
                                onClick={() => {
                                  setSelectedInternship(internship.id);
                                  setActiveTab("candidates");
                                }}
                                data-testid={`button-manage-candidates-${internship.id}`}
                              >
                                <Users className="w-4 h-4 mr-1" />
                                View Applications
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="candidates" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Candidate Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedInternship ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Select an Internship</h3>
                    <p className="text-muted-foreground">Choose an internship to view candidate applications</p>
                    <Button 
                      className="mt-4"
                      onClick={() => setActiveTab("internships")}
                      data-testid="button-select-internship"
                    >
                      View Internships
                    </Button>
                  </div>
                ) : applications.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Applications Yet</h3>
                    <p className="text-muted-foreground">Applications will appear here when students apply</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold" data-testid="text-applications-title">
                        Applications for Internship
                      </h3>
                      <Badge variant="outline" data-testid="badge-applications-count">
                        {applications.length} applications
                      </Badge>
                    </div>

                    {applications.map((application: any) => (
                      <Card key={application.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-4 mb-2">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                  <GraduationCap className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                  <h4 className="font-semibold text-lg" data-testid={`text-candidate-name-${application.id}`}>
                                    Student #{application.studentId.slice(-8)}
                                  </h4>
                                  <p className="text-sm text-muted-foreground" data-testid={`text-application-date-${application.id}`}>
                                    Applied: {new Date(application.appliedAt).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              
                              {application.matchScore && (
                                <div className="mb-3">
                                  <Badge 
                                    className={`${
                                      application.matchScore >= 80 
                                        ? 'bg-green-100 text-green-800' 
                                        : application.matchScore >= 60 
                                        ? 'bg-blue-100 text-blue-800' 
                                        : 'bg-yellow-100 text-yellow-800'
                                    }`}
                                    data-testid={`badge-match-score-${application.id}`}
                                  >
                                    {application.matchScore}% Match
                                  </Badge>
                                </div>
                              )}

                              {application.aiAnalysis && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                                  <p className="text-sm text-blue-700" data-testid={`text-ai-analysis-${application.id}`}>
                                    <strong>AI Analysis:</strong> {application.aiAnalysis}
                                  </p>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center space-x-2">
                              <Badge 
                                className={`${
                                  application.status === 'selected' 
                                    ? 'bg-green-100 text-green-800'
                                    : application.status === 'rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}
                                data-testid={`badge-application-status-${application.id}`}
                              >
                                {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                              </Badge>
                              
                              {application.status === 'pending' && (
                                <div className="flex space-x-2">
                                  <Button
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700"
                                    onClick={() => handleApplicationStatusUpdate(application.id, 'selected')}
                                    disabled={updateApplicationMutation.isPending}
                                    data-testid={`button-select-candidate-${application.id}`}
                                  >
                                    <UserCheck className="w-4 h-4 mr-1" />
                                    Select
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleApplicationStatusUpdate(application.id, 'rejected')}
                                    disabled={updateApplicationMutation.isPending}
                                    data-testid={`button-reject-candidate-${application.id}`}
                                  >
                                    <UserX className="w-4 h-4 mr-1" />
                                    Reject
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="post-internship" className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Post New Internship</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateInternship} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Internship Title</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Full Stack Developer Intern"
                        value={internshipForm.title}
                        onChange={(e) => setInternshipForm({ ...internshipForm, title: e.target.value })}
                        required
                        data-testid="input-internship-title"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration</Label>
                      <Select 
                        value={internshipForm.duration}
                        onValueChange={(value) => setInternshipForm({ ...internshipForm, duration: value })}
                      >
                        <SelectTrigger data-testid="select-duration">
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1-3 months" data-testid="option-1-3-months">1-3 months</SelectItem>
                          <SelectItem value="3-6 months" data-testid="option-3-6-months">3-6 months</SelectItem>
                          <SelectItem value="6+ months" data-testid="option-6-months">6+ months</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="stipend">Stipend</Label>
                      <Input
                        id="stipend"
                        placeholder="e.g., ₹25,000/month"
                        value={internshipForm.stipend}
                        onChange={(e) => setInternshipForm({ ...internshipForm, stipend: e.target.value })}
                        data-testid="input-stipend"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="internship-location">Location</Label>
                      <Input
                        id="internship-location"
                        placeholder="e.g., Bangalore, Mumbai, Remote"
                        value={internshipForm.location}
                        onChange={(e) => setInternshipForm({ ...internshipForm, location: e.target.value })}
                        data-testid="input-internship-location"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="required-skills">Required Skills (comma-separated)</Label>
                      <Input
                        id="required-skills"
                        placeholder="e.g., React, Node.js, MongoDB, JavaScript"
                        value={internshipForm.requiredSkills}
                        onChange={(e) => setInternshipForm({ ...internshipForm, requiredSkills: e.target.value })}
                        data-testid="input-required-skills"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="internship-description">Job Description</Label>
                      <Textarea
                        id="internship-description"
                        placeholder="Describe the internship role, responsibilities, and requirements..."
                        value={internshipForm.description}
                        onChange={(e) => setInternshipForm({ ...internshipForm, description: e.target.value })}
                        rows={4}
                        required
                        data-testid="textarea-internship-description"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-purple-600 hover:bg-purple-700"
                    disabled={createInternshipMutation.isPending}
                    data-testid="button-post-internship-submit"
                  >
                    {createInternshipMutation.isPending ? "Posting..." : "Post Internship & Get AI Matches"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
