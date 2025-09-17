import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { analyzeStudentInternshipMatch, analyzeResumeATS, extractSkillsFromResume } from "./gemini";
import multer from "multer";
import { createReadStream } from "fs";
import { promisify } from "util";
import { pipeline } from "stream";

const streamPipeline = promisify(pipeline);

// Configure multer for file uploads
const upload = multer({ 
  dest: "uploads/",
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf" || 
        file.mimetype === "application/msword" ||
        file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and Word documents are allowed"));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Student profile routes
  app.get("/api/student/profile", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "student") {
      return res.sendStatus(401);
    }

    try {
      const student = await storage.getStudentByUserId(req.user.id);
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post("/api/student/profile", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "student") {
      return res.sendStatus(401);
    }

    try {
      let student = await storage.getStudentByUserId(req.user.id);
      
      if (student) {
        student = await storage.updateStudent(student.id, req.body);
      } else {
        student = await storage.createStudent({
          ...req.body,
          userId: req.user.id
        });
      }
      
      res.json(student);
    } catch (error) {
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Resume upload and analysis
  app.post("/api/student/resume", upload.single("resume"), async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "student") {
      return res.sendStatus(401);
    }

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    try {
      // Here you would process the PDF/Word file to extract text
      // For now, we'll simulate with a placeholder
      const resumeText = "Sample resume content would be extracted here";
      
      const skills = await extractSkillsFromResume(resumeText);
      
      // Update student profile with extracted skills
      const student = await storage.getStudentByUserId(req.user.id);
      if (student) {
        await storage.updateStudent(student.id, {
          resumeUrl: `/uploads/${req.file.filename}`,
          skills: [...(student.skills || []), ...skills]
        });
      }

      res.json({ skills, resumeUrl: `/uploads/${req.file.filename}` });
    } catch (error) {
      res.status(500).json({ message: "Failed to process resume" });
    }
  });

  // ATS Analysis
  app.post("/api/student/ats-analysis", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "student") {
      return res.sendStatus(401);
    }

    try {
      const { resumeText, jobRequirements } = req.body;
      const student = await storage.getStudentByUserId(req.user.id);
      
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      const analysis = await analyzeResumeATS(resumeText, jobRequirements);
      
      const report = await storage.createAtsReport({
        studentId: student.id,
        jobRequirements,
        resumeText,
        compatibilityScore: analysis.compatibilityScore,
        suggestions: analysis.suggestions,
        analysis: analysis
      });

      res.json(report);
    } catch (error) {
      res.status(500).json({ message: "Failed to analyze resume" });
    }
  });

  // Get AI recommendations for student
  app.get("/api/student/recommendations", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "student") {
      return res.sendStatus(401);
    }

    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student || !student.skills) {
        return res.json([]);
      }

      const internships = await storage.getAllInternships();
      const recommendations = [];

      for (const internship of internships.slice(0, 10)) { // Limit to 10 for performance
        try {
          const match = await analyzeStudentInternshipMatch(
            student.skills,
            internship.requiredSkills || [],
            `${student.college || ""} ${student.location || ""}`.trim()
          );

          recommendations.push({
            internship,
            matchScore: match.score,
            aiAnalysis: match.reasoning
          });
        } catch (error) {
          console.error("Error analyzing match for internship:", internship.id, error);
        }
      }

      // Sort by match score
      recommendations.sort((a, b) => b.matchScore - a.matchScore);
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get recommendations" });
    }
  });

  // Student applications
  app.get("/api/student/applications", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "student") {
      return res.sendStatus(401);
    }

    try {
      const student = await storage.getStudentByUserId(req.user.id);
      if (!student) {
        return res.json([]);
      }

      const applications = await storage.getApplicationsByStudent(student.id);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.post("/api/student/apply", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "student") {
      return res.sendStatus(401);
    }

    try {
      const { internshipId } = req.body;
      const student = await storage.getStudentByUserId(req.user.id);
      
      if (!student) {
        return res.status(404).json({ message: "Student profile not found" });
      }

      // Check if already applied
      const existingApplications = await storage.getApplicationsByStudent(student.id);
      if (existingApplications.some(app => app.internshipId === internshipId)) {
        return res.status(400).json({ message: "Already applied to this internship" });
      }

      // Get internship and calculate match score
      const internship = await storage.getInternship(internshipId);
      if (!internship) {
        return res.status(404).json({ message: "Internship not found" });
      }

      let matchScore = 50; // Default
      let aiAnalysis = "Basic match analysis";

      try {
        const match = await analyzeStudentInternshipMatch(
          student.skills || [],
          internship.requiredSkills || [],
          `${student.college || ""} ${student.location || ""}`.trim()
        );
        matchScore = match.score;
        aiAnalysis = match.reasoning;
      } catch (error) {
        console.error("Error calculating match score:", error);
      }

      const application = await storage.createApplication({
        studentId: student.id,
        internshipId,
        matchScore,
        aiAnalysis
      });

      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Failed to apply for internship" });
    }
  });

  // Industry profile routes
  app.get("/api/industry/profile", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "industry") {
      return res.sendStatus(401);
    }

    try {
      const industry = await storage.getIndustryByUserId(req.user.id);
      res.json(industry);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.post("/api/industry/profile", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "industry") {
      return res.sendStatus(401);
    }

    try {
      let industry = await storage.getIndustryByUserId(req.user.id);
      
      if (!industry) {
        industry = await storage.createIndustry({
          ...req.body,
          userId: req.user.id
        });
      }
      
      res.json(industry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Industry internship management
  app.get("/api/industry/internships", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "industry") {
      return res.sendStatus(401);
    }

    try {
      const industry = await storage.getIndustryByUserId(req.user.id);
      if (!industry) {
        return res.json([]);
      }

      const internships = await storage.getInternshipsByIndustry(industry.id);
      res.json(internships);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch internships" });
    }
  });

  app.post("/api/industry/internships", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "industry") {
      return res.sendStatus(401);
    }

    try {
      const industry = await storage.getIndustryByUserId(req.user.id);
      if (!industry) {
        return res.status(404).json({ message: "Industry profile not found" });
      }

      const internship = await storage.createInternship({
        ...req.body,
        industryId: industry.id
      });

      res.json(internship);
    } catch (error) {
      res.status(500).json({ message: "Failed to create internship" });
    }
  });

  // Get applications for an internship
  app.get("/api/industry/internships/:id/applications", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "industry") {
      return res.sendStatus(401);
    }

    try {
      const applications = await storage.getApplicationsByInternship(req.params.id);
      res.json(applications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  // Update application status
  app.patch("/api/industry/applications/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "industry") {
      return res.sendStatus(401);
    }

    try {
      const { status } = req.body;
      const application = await storage.updateApplication(req.params.id, { status });
      res.json(application);
    } catch (error) {
      res.status(500).json({ message: "Failed to update application" });
    }
  });

  // Admin analytics routes
  app.get("/api/admin/analytics", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.sendStatus(401);
    }

    try {
      // Calculate basic analytics
      const totalStudents = Array.from((storage as any).students.values()).length;
      const totalInternships = Array.from((storage as any).internships.values()).length;
      const totalApplications = Array.from((storage as any).applications.values()).length;
      
      const applications = Array.from((storage as any).applications.values());
      const placedStudents = applications.filter((app: any) => app.status === "selected").length;
      const placementRate = totalStudents > 0 ? (placedStudents / totalStudents) * 100 : 0;

      res.json({
        totalStudents,
        totalInternships,
        totalApplications,
        placedStudents,
        placementRate,
        fairnessScore: 92.1 // Mock fairness score
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
