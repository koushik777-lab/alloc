import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Users, 
  Briefcase, 
  CheckCircle, 
  TrendingUp,
  AlertTriangle,
  MapPin,
  BarChart3,
  Zap,
  Target,
  Activity
} from "lucide-react";

export default function AdminDashboard() {
  const { user, logoutMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch admin analytics
  const { data: analytics } = useQuery<any>({
    queryKey: ["/api/admin/analytics"],
  });

  const placementRate = analytics?.placementRate || 0;
  const fairnessScore = analytics?.fairnessScore || 92.1;

  // Mock state-wise data for demonstration
  const stateData = [
    { state: "Maharashtra", students: 2145, placed: 1487, rate: 69.3, fairness: "Good" },
    { state: "Karnataka", students: 1987, placed: 1456, rate: 73.2, fairness: "Excellent" },
    { state: "Bihar", students: 1623, placed: 892, rate: 55.0, fairness: "Needs Attention" },
    { state: "Tamil Nadu", students: 1456, placed: 1124, rate: 77.2, fairness: "Good" },
    { state: "Uttar Pradesh", students: 1234, placed: 812, rate: 65.8, fairness: "Fair" },
  ];

  const skillGapData = [
    { skill: "Python", demand: "High", coverage: "Gap Exists" },
    { skill: "React", demand: "High", coverage: "Gap Exists" },
    { skill: "Data Analysis", demand: "Medium", coverage: "Fair" },
    { skill: "Java", demand: "Medium", coverage: "Well Covered" },
    { skill: "Machine Learning", demand: "High", coverage: "Critical Gap" },
  ];

  const getFairnessColor = (fairness: string) => {
    switch (fairness) {
      case "Excellent":
        return "bg-green-100 text-green-800";
      case "Good":
        return "bg-blue-100 text-blue-800";
      case "Fair":
        return "bg-yellow-100 text-yellow-800";
      case "Needs Attention":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDemandColor = (demand: string) => {
    switch (demand) {
      case "High":
        return "bg-red-100 text-red-800";
      case "Medium":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-green-100 text-green-800";
    }
  };

  const getCoverageColor = (coverage: string) => {
    switch (coverage) {
      case "Well Covered":
        return "bg-green-100 text-green-800";
      case "Fair":
        return "bg-yellow-100 text-yellow-800";
      case "Gap Exists":
        return "bg-orange-100 text-orange-800";
      case "Critical Gap":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-green-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-700 rounded-full flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">PM Internship Scheme</h1>
                <p className="text-green-200">System Administrator Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-green-200">Last Updated</p>
                <p className="font-semibold" data-testid="text-last-updated">2 minutes ago</p>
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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            <TabsTrigger value="fairness" data-testid="tab-fairness">Fairness</TabsTrigger>
            <TabsTrigger value="skills" data-testid="tab-skills">Skills Gap</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-8">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-8">
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                  <p className="text-2xl font-bold text-blue-600" data-testid="text-total-students">
                    {analytics?.totalStudents?.toLocaleString() || "12,847"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm font-medium text-muted-foreground">Active Internships</p>
                  <p className="text-2xl font-bold text-purple-600" data-testid="text-active-internships">
                    {analytics?.totalInternships?.toLocaleString() || "3,456"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm font-medium text-muted-foreground">Placed</p>
                  <p className="text-2xl font-bold text-green-600" data-testid="text-placed-students">
                    {analytics?.placedStudents?.toLocaleString() || "8,923"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm font-medium text-muted-foreground">Placement Rate</p>
                  <p className="text-2xl font-bold text-yellow-600" data-testid="text-placement-rate">
                    {placementRate.toFixed(1)}%
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm font-medium text-muted-foreground">Fairness Score</p>
                  <p className="text-2xl font-bold text-red-600" data-testid="text-fairness-score">
                    {fairnessScore}%
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* System Health */}
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Geographic Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Geographic Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Urban Areas</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={65} className="w-32" />
                        <span className="text-sm font-medium" data-testid="text-urban-percentage">65%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Rural Areas</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={35} className="w-32" />
                        <span className="text-sm font-medium" data-testid="text-rural-percentage">35%</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-700" data-testid="text-geographic-status">
                      <strong>Fairness Status:</strong> Distribution meets equity targets. Rural representation within acceptable range.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Gender Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Gender Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Male</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={58} className="w-32" />
                        <span className="text-sm font-medium" data-testid="text-male-percentage">58%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Female</span>
                      <div className="flex items-center space-x-2">
                        <Progress value={42} className="w-32" />
                        <span className="text-sm font-medium" data-testid="text-female-percentage">42%</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-700" data-testid="text-gender-status">
                      <strong>Action Needed:</strong> Slight imbalance detected. Recommend targeted outreach for female participation.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>System Activity Feed</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Activity className="w-5 h-5 text-blue-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium" data-testid="text-activity-1">New internship posted by TechCorp Solutions</p>
                      <p className="text-xs text-muted-foreground">2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium" data-testid="text-activity-2">23 students successfully placed in Karnataka</p>
                      <p className="text-xs text-muted-foreground">15 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium" data-testid="text-activity-3">Fairness alert: Bihar placement rate below threshold</p>
                      <p className="text-xs text-muted-foreground">1 hour ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="mt-8">
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              {/* Placement Trends */}
              <Card>
                <CardHeader>
                  <CardTitle>Placement Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">This Month</span>
                      <Badge className="bg-green-100 text-green-800" data-testid="badge-month-trend">+12% ↑</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">This Quarter</span>
                      <Badge className="bg-blue-100 text-blue-800" data-testid="badge-quarter-trend">+8% ↑</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">This Year</span>
                      <Badge className="bg-purple-100 text-purple-800" data-testid="badge-year-trend">+15% ↑</Badge>
                    </div>
                  </div>
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-700" data-testid="text-trend-insight">
                      <strong>Insight:</strong> Consistent growth in placement rates across all time periods. 
                      AI matching system showing positive impact.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Application Volume */}
              <Card>
                <CardHeader>
                  <CardTitle>Application Volume</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center mb-4">
                      <p className="text-3xl font-bold text-primary" data-testid="text-total-applications">
                        {analytics?.totalApplications?.toLocaleString() || "45,267"}
                      </p>
                      <p className="text-sm text-muted-foreground">Total Applications</p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-lg font-semibold text-yellow-600" data-testid="text-pending-applications">8,234</p>
                        <p className="text-xs text-muted-foreground">Pending</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-green-600" data-testid="text-approved-applications">28,156</p>
                        <p className="text-xs text-muted-foreground">Approved</p>
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-red-600" data-testid="text-rejected-applications">8,877</p>
                        <p className="text-xs text-muted-foreground">Rejected</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* System Performance */}
            <Card>
              <CardHeader>
                <CardTitle>System Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Zap className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-blue-600" data-testid="text-ai-accuracy">94.2%</p>
                    <p className="text-sm text-muted-foreground">AI Match Accuracy</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-green-600" data-testid="text-success-rate">87.3%</p>
                    <p className="text-sm text-muted-foreground">Placement Success Rate</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <BarChart3 className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-purple-600" data-testid="text-avg-time">4.2</p>
                    <p className="text-sm text-muted-foreground">Avg. Days to Match</p>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <Users className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-orange-600" data-testid="text-satisfaction">92%</p>
                    <p className="text-sm text-muted-foreground">User Satisfaction</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fairness" className="mt-8">
            {/* State-wise Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>State-wise Allocation Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/30">
                      <tr>
                        <th className="text-left p-3">State</th>
                        <th className="text-right p-3">Students</th>
                        <th className="text-right p-3">Placed</th>
                        <th className="text-right p-3">Rate</th>
                        <th className="text-right p-3">Fairness</th>
                        <th className="text-right p-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stateData.map((state, index) => (
                        <tr key={index}>
                          <td className="p-3 font-medium" data-testid={`text-state-${index}`}>
                            <div className="flex items-center space-x-2">
                              <MapPin className="w-4 h-4 text-muted-foreground" />
                              <span>{state.state}</span>
                            </div>
                          </td>
                          <td className="p-3 text-right" data-testid={`text-students-${index}`}>
                            {state.students.toLocaleString()}
                          </td>
                          <td className="p-3 text-right" data-testid={`text-placed-${index}`}>
                            {state.placed.toLocaleString()}
                          </td>
                          <td className="p-3 text-right" data-testid={`text-rate-${index}`}>
                            {state.rate}%
                          </td>
                          <td className="p-3 text-right">
                            <Badge 
                              className={getFairnessColor(state.fairness)}
                              data-testid={`badge-fairness-${index}`}
                            >
                              {state.fairness}
                            </Badge>
                          </td>
                          <td className="p-3 text-right">
                            {state.fairness === "Needs Attention" ? (
                              <Button 
                                size="sm" 
                                className="bg-blue-600 hover:bg-blue-700"
                                data-testid={`button-boost-${index}`}
                              >
                                Boost Priority
                              </Button>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="outline"
                                data-testid={`button-details-${index}`}
                              >
                                View Details
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Fairness Alerts */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Fairness Monitoring Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-800" data-testid="text-alert-1">
                        Bihar state placement rate (55.0%) is below national average
                      </p>
                      <p className="text-xs text-red-600">Action required: Increase industry outreach in Bihar region</p>
                    </div>
                    <Button size="sm" className="bg-red-600 hover:bg-red-700" data-testid="button-resolve-alert-1">
                      Take Action
                    </Button>
                  </div>
                  <div className="flex items-center space-x-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-yellow-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-yellow-800" data-testid="text-alert-2">
                        Gender imbalance detected: Female participation at 42%
                      </p>
                      <p className="text-xs text-yellow-600">Recommendation: Launch targeted female engagement campaigns</p>
                    </div>
                    <Button size="sm" variant="outline" data-testid="button-resolve-alert-2">
                      Monitor
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="skills" className="mt-8">
            {/* Skill Gap Analysis */}
            <Card>
              <CardHeader>
                <CardTitle>Skill Gap Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-medium mb-4">Industry Demand vs Student Skills</h4>
                    <div className="space-y-3">
                      {skillGapData.map((skill, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                          <div className="flex-1">
                            <p className="font-medium" data-testid={`text-skill-${index}`}>{skill.skill}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge 
                              className={getDemandColor(skill.demand)}
                              data-testid={`badge-demand-${index}`}
                            >
                              {skill.demand} Demand
                            </Badge>
                            <Badge 
                              className={getCoverageColor(skill.coverage)}
                              data-testid={`badge-coverage-${index}`}
                            >
                              {skill.coverage}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-4">Recommended Actions</h4>
                    <div className="space-y-3">
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm font-medium text-red-800" data-testid="text-action-1">Critical Skills Gap</p>
                        <p className="text-xs text-red-600 mt-1">
                          Machine Learning and Python show critical gaps. Recommend skill development programs.
                        </p>
                        <Button size="sm" className="mt-2 bg-red-600 hover:bg-red-700" data-testid="button-skill-program">
                          Launch Skill Program
                        </Button>
                      </div>
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-sm font-medium text-yellow-800" data-testid="text-action-2">Moderate Gap</p>
                        <p className="text-xs text-yellow-600 mt-1">
                          React skills gap identified. Partner with educational institutions for training.
                        </p>
                        <Button size="sm" variant="outline" className="mt-2" data-testid="button-partner-institutes">
                          Partner with Institutes
                        </Button>
                      </div>
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm font-medium text-green-800" data-testid="text-action-3">Well Covered</p>
                        <p className="text-xs text-green-600 mt-1">
                          Java skills are well covered. Consider advanced training modules.
                        </p>
                        <Button size="sm" variant="outline" className="mt-2" data-testid="button-advanced-training">
                          Advanced Training
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills Development Pipeline */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Skills Development Pipeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <TrendingUp className="w-8 h-8 text-blue-600" />
                    </div>
                    <h3 className="font-semibold mb-2">Active Programs</h3>
                    <p className="text-2xl font-bold text-blue-600 mb-2" data-testid="text-active-programs">12</p>
                    <p className="text-sm text-muted-foreground">Skill development programs running</p>
                  </div>

                  <div className="text-center p-6 bg-green-50 rounded-lg">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="font-semibold mb-2">Enrolled Students</h3>
                    <p className="text-2xl font-bold text-green-600 mb-2" data-testid="text-enrolled-students">3,456</p>
                    <p className="text-sm text-muted-foreground">Students in training programs</p>
                  </div>

                  <div className="text-center p-6 bg-purple-50 rounded-lg">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-purple-600" />
                    </div>
                    <h3 className="font-semibold mb-2">Completed</h3>
                    <p className="text-2xl font-bold text-purple-600 mb-2" data-testid="text-completed-programs">8,234</p>
                    <p className="text-sm text-muted-foreground">Successfully completed programs</p>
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
