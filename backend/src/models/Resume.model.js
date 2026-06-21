/*
 * Resume.model.js
 * ---------------
 * Mongoose schema and model for user resumes.
 *
 * Each resume belongs to a single user (referenced via `userId`).
 * The schema stores standard resume sections as sub-documents so the
 * data is easy to read and extend later.
 *
 * Sections:
 *   - personalInfo: name, email, phone, linkedin, github
 *   - education:    array of { college, degree, cgpa, startYear, endYear }
 *   - experience:   array of { company, role, description }
 *   - projects:     array of { name, technologies, description }
 *   - skills:       comma-separated string
 */

const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    college:   { type: String, default: "" },
    degree:    { type: String, default: "" },
    cgpa:      { type: String, default: "" },
    startYear: { type: String, default: "" },
    endYear:   { type: String, default: "" },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    company:      { type: String, default: "" },
    role:         { type: String, default: "" },
    description:  { type: String, default: "" },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    name:         { type: String, default: "" },
    technologies: { type: String, default: "" },
    description:  { type: String, default: "" },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "Untitled Resume",
    },
    personalInfo: {
      fullName: { type: String, default: "" },
      email:    { type: String, default: "" },
      phone:    { type: String, default: "" },
      linkedin: { type: String, default: "" },
      github:   { type: String, default: "" },
    },
    education:  [educationSchema],
    experience: [experienceSchema],
    projects:   [projectSchema],
    skills:     { type: String, default: "" },
    template:   { type: String, default: "classic" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
