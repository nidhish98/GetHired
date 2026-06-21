import { renderFormattedText, isNotEmpty, isEmptyResume } from "./templateHelpers";

const ACCENT = "#d9c59a";

export default function ModernTemplate({ resume, sectionOrder }) {
  const { personalInfo, education, experience, projects, skills } = resume;
  const headerName = personalInfo.fullName || "Your Name";

  function SectionHeading({ text }) {
    return (
      <div className="flex items-center gap-3 mb-3 mt-5">
        <div className="h-[2px] w-6" style={{ backgroundColor: ACCENT }} />
        <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-gray-800">{text}</h2>
      </div>
    );
  }

  function renderEducation() {
    if (!education || education.length === 0 || !education.some(isNotEmpty)) return null;
    return (
      <>
        <SectionHeading text="Education" />
        {education.map((item, i) => (
          <div key={i} className="mb-3">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-gray-900">{item.college}</span>
              <span className="text-sm text-gray-500">
                {[item.startYear, item.endYear].filter(Boolean).join(" – ")}
              </span>
            </div>
            <div className="flex items-baseline justify-between text-sm text-gray-600 mt-0.5">
              <span>{item.degree}</span>
              {item.cgpa && <span>CGPA: {item.cgpa}</span>}
            </div>
          </div>
        ))}
      </>
    );
  }

  function renderExperience() {
    if (!experience || experience.length === 0 || !experience.some(isNotEmpty)) return null;
    return (
      <>
        <SectionHeading text="Experience" />
        {experience.map((item, i) => (
          <div key={i} className="mb-4">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-gray-900">{item.company}</span>
              <span className="text-sm text-gray-500">{item.role}</span>
            </div>
            {item.description && (
              <p className="mt-1 text-sm text-gray-600 leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: renderFormattedText(item.description) }} />
            )}
          </div>
        ))}
      </>
    );
  }

  function renderProjects() {
    if (!projects || projects.length === 0 || !projects.some(isNotEmpty)) return null;
    return (
      <>
        <SectionHeading text="Projects" />
        {projects.map((item, i) => (
          <div key={i} className="mb-4">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-gray-900">{item.name}</span>
              {item.technologies && (
                <span className="text-sm text-gray-500">{item.technologies}</span>
              )}
            </div>
            {item.description && (
              <p className="mt-1 text-sm text-gray-600 leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: renderFormattedText(item.description) }} />
            )}
          </div>
        ))}
      </>
    );
  }

  function renderSkills() {
    if (!skills) return null;
    return (
      <>
        <SectionHeading text="Skills" />
        <p className="text-sm text-gray-600">{skills}</p>
      </>
    );
  }

  function renderSection(key) {
    switch (key) {
      case "education": return renderEducation();
      case "skills": return renderSkills();
      case "experience": return renderExperience();
      case "projects": return renderProjects();
      default: return null;
    }
  }

  return (
    <div className="bg-white px-10 py-12 shadow-sm font-sans">
      <div className="text-center">
        <h1 className="text-3xl font-light tracking-wide text-gray-900">
          {headerName}
        </h1>
        <div className="mt-3 text-sm text-gray-500">
          {[personalInfo.email, personalInfo.phone].filter(Boolean).join("  ·  ")}
        </div>
        <div className="text-sm text-gray-500">
          {[personalInfo.linkedin, personalInfo.github].filter(Boolean).join("  ·  ")}
        </div>
      </div>

      <div className="my-5" style={{ borderTop: `1px solid ${ACCENT}20` }} />

      {sectionOrder.map((key) => (
        <div key={key}>{renderSection(key)}</div>
      ))}

      {isEmptyResume(resume) && (
        <p className="mt-8 text-center text-sm text-gray-400">
          Fill in your details on the left to see a live preview
        </p>
      )}
    </div>
  );
}
