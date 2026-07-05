const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");

// A basic predefined skill dictionary used to auto-extract skills from resume text.
// Feel free to extend this list as needed.
const SKILL_KEYWORDS = [
  "javascript", "typescript", "react", "react.js", "node", "node.js", "express",
  "mongodb", "mongoose", "sql", "mysql", "postgresql", "python", "django",
  "flask", "java", "spring", "c++", "c#", ".net", "html", "css", "tailwind",
  "bootstrap", "redux", "next.js", "graphql", "rest api", "aws", "azure",
  "docker", "kubernetes", "git", "github", "figma", "excel", "communication",
  "leadership", "project management", "data analysis", "machine learning",
  "ai", "tensorflow", "pytorch", "php", "laravel", "angular", "vue",
];

// Extract raw text from an uploaded resume file (.pdf or .txt supported for text extraction).
// .doc/.docx are stored but not parsed for text in this basic version.
async function extractTextFromResume(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  try {
    if (ext === ".pdf") {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text || "";
    }
    if (ext === ".txt") {
      return fs.readFileSync(filePath, "utf-8");
    }
    return ""; // doc/docx not parsed in this basic version
  } catch (err) {
    console.error("Resume parse error:", err.message);
    return "";
  }
}

// Extract skills by simple keyword matching against SKILL_KEYWORDS
function extractSkillsFromText(text) {
  const lowerText = text.toLowerCase();
  const found = SKILL_KEYWORDS.filter((skill) => lowerText.includes(skill));
  return [...new Set(found)];
}

// Calculate match score (%) between candidate skills and job required skills
function calculateMatchScore(candidateSkills = [], requiredSkills = []) {
  if (!requiredSkills.length) return 0;
  const candidateSet = new Set(candidateSkills.map((s) => s.toLowerCase()));
  const matched = requiredSkills.filter((s) => candidateSet.has(s.toLowerCase()));
  return Math.round((matched.length / requiredSkills.length) * 100);
}

module.exports = { extractTextFromResume, extractSkillsFromText, calculateMatchScore, SKILL_KEYWORDS };
