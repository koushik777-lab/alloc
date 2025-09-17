import { 
  User, Student, Industry, Internship, Application, AtsReport,
  InsertUser, InsertStudent, InsertIndustry, InsertInternship, 
  InsertApplication, InsertAtsReport 
} from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  sessionStore: session.Store;
  
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Student operations
  getStudent(id: string): Promise<Student | undefined>;
  getStudentByUserId(userId: string): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, updates: Partial<Student>): Promise<Student>;
  
  // Industry operations
  getIndustry(id: string): Promise<Industry | undefined>;
  getIndustryByUserId(userId: string): Promise<Industry | undefined>;
  createIndustry(industry: InsertIndustry): Promise<Industry>;
  
  // Internship operations
  getInternship(id: string): Promise<Internship | undefined>;
  getInternshipsByIndustry(industryId: string): Promise<Internship[]>;
  getAllInternships(): Promise<Internship[]>;
  createInternship(internship: InsertInternship): Promise<Internship>;
  updateInternship(id: string, updates: Partial<Internship>): Promise<Internship>;
  
  // Application operations
  getApplication(id: string): Promise<Application | undefined>;
  getApplicationsByStudent(studentId: string): Promise<Application[]>;
  getApplicationsByInternship(internshipId: string): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: string, updates: Partial<Application>): Promise<Application>;
  
  // ATS Report operations
  createAtsReport(report: InsertAtsReport): Promise<AtsReport>;
  getAtsReportsByStudent(studentId: string): Promise<AtsReport[]>;
}

export class MemStorage implements IStorage {
  public sessionStore: session.Store;
  private users: Map<string, User> = new Map();
  private students: Map<string, Student> = new Map();
  private industries: Map<string, Industry> = new Map();
  private internships: Map<string, Internship> = new Map();
  private applications: Map<string, Application> = new Map();
  private atsReports: Map<string, AtsReport> = new Map();

  constructor() {
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  // Student operations
  async getStudent(id: string): Promise<Student | undefined> {
    return this.students.get(id);
  }

  async getStudentByUserId(userId: string): Promise<Student | undefined> {
    return Array.from(this.students.values()).find(student => student.userId === userId);
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const id = randomUUID();
    const student: Student = { 
      ...insertStudent, 
      id,
      college: insertStudent.college || null,
      location: insertStudent.location || null,
      skills: insertStudent.skills || null,
      resumeUrl: insertStudent.resumeUrl || null,
      gpa: insertStudent.gpa || null,
      profileCompleteness: insertStudent.profileCompleteness || null
    };
    this.students.set(id, student);
    return student;
  }

  async updateStudent(id: string, updates: Partial<Student>): Promise<Student> {
    const existing = this.students.get(id);
    if (!existing) throw new Error("Student not found");
    
    const updated = { ...existing, ...updates };
    this.students.set(id, updated);
    return updated;
  }

  // Industry operations
  async getIndustry(id: string): Promise<Industry | undefined> {
    return this.industries.get(id);
  }

  async getIndustryByUserId(userId: string): Promise<Industry | undefined> {
    return Array.from(this.industries.values()).find(industry => industry.userId === userId);
  }

  async createIndustry(insertIndustry: InsertIndustry): Promise<Industry> {
    const id = randomUUID();
    const industry: Industry = { 
      ...insertIndustry, 
      id,
      location: insertIndustry.location || null,
      industry: insertIndustry.industry || null,
      description: insertIndustry.description || null
    };
    this.industries.set(id, industry);
    return industry;
  }

  // Internship operations
  async getInternship(id: string): Promise<Internship | undefined> {
    return this.internships.get(id);
  }

  async getInternshipsByIndustry(industryId: string): Promise<Internship[]> {
    return Array.from(this.internships.values()).filter(
      internship => internship.industryId === industryId
    );
  }

  async getAllInternships(): Promise<Internship[]> {
    return Array.from(this.internships.values()).filter(i => i.isActive);
  }

  async createInternship(insertInternship: InsertInternship): Promise<Internship> {
    const id = randomUUID();
    const internship: Internship = { 
      ...insertInternship, 
      id,
      createdAt: new Date(),
      duration: insertInternship.duration || null,
      stipend: insertInternship.stipend || null,
      location: insertInternship.location || null,
      requiredSkills: insertInternship.requiredSkills || null,
      isActive: insertInternship.isActive ?? true
    };
    this.internships.set(id, internship);
    return internship;
  }

  async updateInternship(id: string, updates: Partial<Internship>): Promise<Internship> {
    const existing = this.internships.get(id);
    if (!existing) throw new Error("Internship not found");
    
    const updated = { ...existing, ...updates };
    this.internships.set(id, updated);
    return updated;
  }

  // Application operations
  async getApplication(id: string): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async getApplicationsByStudent(studentId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(
      app => app.studentId === studentId
    );
  }

  async getApplicationsByInternship(internshipId: string): Promise<Application[]> {
    return Array.from(this.applications.values()).filter(
      app => app.internshipId === internshipId
    );
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const id = randomUUID();
    const application: Application = { 
      ...insertApplication, 
      id,
      appliedAt: new Date(),
      status: insertApplication.status || "pending",
      matchScore: insertApplication.matchScore || null,
      aiAnalysis: insertApplication.aiAnalysis || null
    };
    this.applications.set(id, application);
    return application;
  }

  async updateApplication(id: string, updates: Partial<Application>): Promise<Application> {
    const existing = this.applications.get(id);
    if (!existing) throw new Error("Application not found");
    
    const updated = { ...existing, ...updates };
    this.applications.set(id, updated);
    return updated;
  }

  // ATS Report operations
  async createAtsReport(insertReport: InsertAtsReport): Promise<AtsReport> {
    const id = randomUUID();
    const report: AtsReport = { 
      ...insertReport, 
      id,
      createdAt: new Date(),
      compatibilityScore: insertReport.compatibilityScore || null,
      suggestions: insertReport.suggestions || null,
      analysis: insertReport.analysis || null
    };
    this.atsReports.set(id, report);
    return report;
  }

  async getAtsReportsByStudent(studentId: string): Promise<AtsReport[]> {
    return Array.from(this.atsReports.values()).filter(
      report => report.studentId === studentId
    );
  }
}

export const storage = new MemStorage();
