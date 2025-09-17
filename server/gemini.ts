import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface MatchResult {
  score: number;
  reasoning: string;
  matchedSkills: string[];
  missingSkills: string[];
}

export interface ATSAnalysis {
  compatibilityScore: number;
  suggestions: string[];
  strengths: string[];
  weaknesses: string[];
  keywordMatch: number;
}

export async function analyzeStudentInternshipMatch(
  studentSkills: string[],
  internshipRequirements: string[],
  studentProfile: string
): Promise<MatchResult> {
  try {
    const prompt = `Analyze the compatibility between a student and an internship:

Student Skills: ${studentSkills.join(", ")}
Student Profile: ${studentProfile}
Internship Requirements: ${internshipRequirements.join(", ")}

Provide a detailed analysis with a match score (0-100), reasoning, matched skills, and missing skills.
Focus on technical skills alignment, transferable skills, and growth potential.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            score: { type: "number" },
            reasoning: { type: "string" },
            matchedSkills: { type: "array", items: { type: "string" } },
            missingSkills: { type: "array", items: { type: "string" } }
          },
          required: ["score", "reasoning", "matchedSkills", "missingSkills"]
        }
      },
      contents: prompt
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }
    throw new Error("Empty response from Gemini");
  } catch (error) {
    console.error("Error analyzing match:", error);
    throw new Error(`Failed to analyze student-internship match: ${error}`);
  }
}

export async function analyzeResumeATS(
  resumeText: string,
  jobRequirements: string
): Promise<ATSAnalysis> {
  try {
    const prompt = `Perform an ATS (Applicant Tracking System) analysis:

Resume Content: ${resumeText}
Job Requirements: ${jobRequirements}

Analyze the resume against the job requirements and provide:
1. Compatibility score (0-100)
2. Specific suggestions for improvement
3. Key strengths found
4. Areas of weakness
5. Keyword match percentage

Focus on ATS optimization, keyword matching, and formatting recommendations.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            compatibilityScore: { type: "number" },
            suggestions: { type: "array", items: { type: "string" } },
            strengths: { type: "array", items: { type: "string" } },
            weaknesses: { type: "array", items: { type: "string" } },
            keywordMatch: { type: "number" }
          },
          required: ["compatibilityScore", "suggestions", "strengths", "weaknesses", "keywordMatch"]
        }
      },
      contents: prompt
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    }
    throw new Error("Empty response from Gemini");
  } catch (error) {
    console.error("Error analyzing ATS:", error);
    throw new Error(`Failed to analyze resume: ${error}`);
  }
}

export async function extractSkillsFromResume(resumeText: string): Promise<string[]> {
  try {
    const prompt = `Extract technical and professional skills from this resume:

${resumeText}

Return a JSON array of skills found in the resume. Focus on:
- Programming languages
- Frameworks and libraries
- Tools and technologies  
- Soft skills mentioned
- Certifications
- Domain expertise

Only include skills that are explicitly mentioned.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            skills: { type: "array", items: { type: "string" } }
          },
          required: ["skills"]
        }
      },
      contents: prompt
    });

    const rawJson = response.text;
    if (rawJson) {
      const result = JSON.parse(rawJson);
      return result.skills || [];
    }
    return [];
  } catch (error) {
    console.error("Error extracting skills:", error);
    return [];
  }
}
