const GROQ_API_KEY = process.env.GROQ_API_KEY;
const MODEL = "llama-3.3-70b-versatile";
const API_URL = "https://api.groq.com/openai/v1/chat/completions";

async function generateContent(prompt) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return (data?.choices?.[0]?.message?.content || "").trim();
}

function buildExperiencePrompt(company, role) {
  return `Write a professional resume description for the role of ${role || "a team member"} at ${company || "a company"}.
Write 3-4 bullet points focused on achievements, responsibilities, and impact.
Use action verbs and quantify results where possible.
Keep each bullet concise and professional.
Return only the bullet points, one per line, starting with "-".`;
}

function buildProjectPrompt(name, technologies) {
  return `Write a professional resume description for a project called ${name || "a project"} using ${technologies || "modern technologies"}.
Write 2-3 bullet points describing the purpose, technologies used, and key outcomes.
Keep each bullet concise and professional.
Return only the bullet points, one per line, starting with "-".`;
}

module.exports = { generateContent, buildExperiencePrompt, buildProjectPrompt };
