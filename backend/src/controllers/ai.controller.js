const { generateContent, buildExperiencePrompt, buildProjectPrompt } = require("../services/groq");

async function generateDescription(req, res) {
  try {
    const { type, company, role, name, technologies } = req.body;

    if (!type || !["experience", "projects"].includes(type)) {
      return res.status(400).json({ message: "type must be 'experience' or 'projects'" });
    }

    const prompt = type === "experience"
      ? buildExperiencePrompt(company, role)
      : buildProjectPrompt(name, technologies);

    const description = await generateContent(prompt);
    res.json({ description });
  } catch (err) {
    console.error("AI generate error:", err);
    res.status(500).json({ message: err.message || "Failed to generate description" });
  }
}

module.exports = { generateDescription };
