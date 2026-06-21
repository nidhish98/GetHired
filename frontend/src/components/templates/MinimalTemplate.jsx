import { renderFormattedText, isNotEmpty, isEmptyResume } from "./templateHelpers";

export default function MinimalTemplate({ resume, sectionOrder }) {
  const { personalInfo, education, experience, projects, skills } = resume;
  const headerName = personalInfo.fullName || "Your Name";

  function SectionHeading({ text }) {
    return (
      <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400 mb-3 mt-6">
        {text}
      </h2>
    );
  }

  function renderEducation() {
    if (!education || education.length === 0 || !education.some(isNotEmpty)) return null;
    return (
      <>
        <SectionHeading text="Education" />
        {education.map((item, i) => (
          <div key={i} className="mb-3">
            <div className="font-medium text-gray-900">{item.college}</div>
            <div className="flex items-baseline justify-between text-sm text-gray-500 mt-0.5">
              <span>{item.degree}</span>
              <span>
                {[item.startYear, item.endYear].filter(Boolean).join(" – ")}
                {item.cgpa ? `  |  CGPA: ${item.cgpa}` : ""}
              </span>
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
              <span className="font-medium text-gray-900">{item.company}</span>
              <span className="text-sm text-gray-400">{item.role}</span>
            </div>
            {item.description && (
              <p className="mt-1.5 text-sm text-gray-600 leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: renderFormattedText(item.description) }} />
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
              <span className="font-medium text-gray-900">{item.name}</span>
              {item.technologies && (
                <span className="text-sm text-gray-400">{item.technologies}</span>
              )}
            </div>
            {item.description && (
              <p className="mt-1.5 text-sm text-gray-600 leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: renderFormattedText(item.description) }} />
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
    <div className="bg-white px-12 py-14 shadow-sm font-sans">
      <div className="mb-1">
        <h1 className="text-2xl font-light text-gray-900">
          {headerName}
        </h1>
      </div>
      <div className="text-xs text-gray-400 space-y-0.5">
        {[personalInfo.email, personalInfo.phone, personalInfo.linkedin, personalInfo.github]
          .filter(Boolean)
          .map((item, i, arr) => (
            <span key={i}>
              {item}
              {i < arr.length - 1 && <span className="mx-1.5">/</span>}
            </span>
          ))}
      </div>

      <div className="my-6 border-t border-gray-100" />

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
