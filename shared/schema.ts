import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["student", "industry", "admin"] }).notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  college: text("college"),
  location: text("location"),
  skills: text("skills").array(),
  resumeUrl: text("resume_url"),
  gpa: text("gpa"),
  profileCompleteness: integer("profile_completeness").default(0),
});

export const industries = pgTable("industries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  companyName: text("company_name").notNull(),
  location: text("location"),
  industry: text("industry"),
  description: text("description"),
});

export const internships = pgTable("internships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  industryId: varchar("industry_id").notNull().references(() => industries.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  requiredSkills: text("required_skills").array(),
  duration: text("duration"),
  stipend: text("stipend"),
  location: text("location"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  internshipId: varchar("internship_id").notNull().references(() => internships.id),
  status: text("status", { enum: ["pending", "selected", "rejected"] }).default("pending"),
  matchScore: integer("match_score"),
  aiAnalysis: text("ai_analysis"),
  appliedAt: timestamp("applied_at").defaultNow(),
});

export const atsReports = pgTable("ats_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  jobRequirements: text("job_requirements").notNull(),
  resumeText: text("resume_text").notNull(),
  compatibilityScore: integer("compatibility_score"),
  suggestions: text("suggestions").array(),
  analysis: jsonb("analysis"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export const insertIndustrySchema = createInsertSchema(industries).omit({ id: true });
export const insertInternshipSchema = createInsertSchema(internships).omit({ id: true, createdAt: true });
export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true, appliedAt: true });
export const insertAtsReportSchema = createInsertSchema(atsReports).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Industry = typeof industries.$inferSelect;
export type Internship = typeof internships.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type AtsReport = typeof atsReports.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertIndustry = z.infer<typeof insertIndustrySchema>;
export type InsertInternship = z.infer<typeof insertInternshipSchema>;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type InsertAtsReport = z.infer<typeof insertAtsReportSchema>;
