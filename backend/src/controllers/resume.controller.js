/*
 * resume.controller.js
 * --------------------
 * Handles CRUD operations for resumes.
 *
 * API:
 *   GET    /api/resumes      — list all resumes for the authenticated user
 *   GET    /api/resumes/:id  — get a single resume (must belong to user)
 *   POST   /api/resumes      — create a new resume
 *   PUT    /api/resumes/:id  — update an existing resume
 *   DELETE /api/resumes/:id  — delete a resume
 *
 * All routes are protected by the auth middleware (req.user is set).
 * Every query scopes to req.user.id so users can only access their own
 * resumes.
 */

const Resume = require("../models/Resume.model");

// ---------------------------------------------------------------------
// GET /api/resumes  — list all resumes for the logged-in user
// ---------------------------------------------------------------------
exports.list = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .sort({ updatedAt: -1 })
      .select("title updatedAt");
    res.json(resumes);
  } catch (err) {
    console.error("List resumes error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------------------------------
// GET /api/resumes/:id  — get a single resume
// ---------------------------------------------------------------------
exports.getById = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json(resume);
  } catch (err) {
    console.error("Get resume error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------------------------------
// POST /api/resumes  — create a new resume
// ---------------------------------------------------------------------
exports.create = async (req, res) => {
  try {
    const resume = await Resume.create({
      userId: req.user.id,
      ...req.body,
    });
    res.status(201).json(resume);
  } catch (err) {
    console.error("Create resume error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------------------------------
// PUT /api/resumes/:id  — update an existing resume
// ---------------------------------------------------------------------
exports.update = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json(resume);
  } catch (err) {
    console.error("Update resume error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------------------------------
// DELETE /api/resumes/:id  — delete a resume
// ---------------------------------------------------------------------
exports.remove = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }
    res.json({ message: "Resume deleted" });
  } catch (err) {
    console.error("Delete resume error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
