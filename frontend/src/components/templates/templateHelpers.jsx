export function renderFormattedText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>");
}

export function SectionTitle({ text, className = "" }) {
  return (
    <h2 className={`mb-2 mt-4 text-base font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1 ${className}`}>
      {text}
    </h2>
  );
}

export function isNotEmpty(obj) {
  return Object.values(obj).some((v) => v && String(v).trim() !== "");
}

export function isEmptyResume(resume) {
  const { personalInfo, education, experience, projects, skills } = resume;
  const allEmpty = [personalInfo, ...education, ...experience, ...projects].every(
    (obj) => !isNotEmpty(obj)
  );
  return allEmpty && !skills;
}
