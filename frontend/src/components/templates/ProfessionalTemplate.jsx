import { renderFormattedText, isNotEmpty, isEmptyResume } from "./templateHelpers";

export default function ProfessionalTemplate({ resume, sectionOrder }) {
  const { personalInfo, education, experience, projects, skills } = resume;
  const headerName = personalInfo.fullName || "Your Name";

  const contactItems = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.linkedin,
    personalInfo.github,
  ].filter(Boolean);

  function SectionHeading({ text }) {
    return (
      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-800 border-b border-gray-200 pb-1.5 mb-3 mt-1">
        {text}
      </h2>
    );
  }

  function SidebarSection({ title, children }) {
    if (!children) return null;
    return (
      <div className="mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-400 mb-2">{title}</h3>
        {children}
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
            <div className="font-semibold text-gray-900 text-sm">{item.college}</div>
            <div className="text-xs text-gray-500 mt-0.5">
              {item.degree}
              {item.cgpa ? ` — CGPA: ${item.cgpa}` : ""}
            </div>
            <div className="text-xs text-gray-400">
              {[item.startYear, item.endYear].filter(Boolean).join(" – ")}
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
              <span className="font-semibold text-gray-900 text-sm">{item.company}</span>
              <span className="text-xs text-gray-500">{item.role}</span>
            </div>
            {item.description && (
              <p className="mt-1 text-xs text-gray-600 leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: renderFormattedText(item.description) }} />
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
              <span className="font-semibold text-gray-900 text-sm">{item.name}</span>
              {item.technologies && (
                <span className="text-xs text-gray-500">{item.technologies}</span>
              )}
            </div>
            {item.description && (
              <p className="mt-1 text-xs text-gray-600 leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: renderFormattedText(item.description) }} />
            )}
          </div>
        ))}
      </>
    );
  }

  function renderSkills() {
    if (!skills) return null;
    return (
      <p className="text-xs text-gray-500 leading-relaxed">{skills}</p>
    );
  }

  function renderSection(key) {
    switch (key) {
      case "education": return renderEducation();
      case "skills": return null;
      case "experience": return renderExperience();
      case "projects": return renderProjects();
      default: return null;
    }
  }

  const sidebarSkills = sectionOrder.includes("skills") ? skills : null;

  return (
    <div className="bg-white shadow-sm font-sans flex min-h-[297mm]">
      <div className="w-[30%] bg-gray-50 p-6 pt-10 flex flex-col gap-6">
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-tight">{headerName}</h1>
        </div>

        <SidebarSection title="Contact">
          <div className="space-y-1.5">
            {contactItems.map((item, i) => (
              <p key={i} className="text-xs text-gray-500 break-words">{item}</p>
            ))}
          </div>
        </SidebarSection>

        {sidebarSkills && (
          <SidebarSection title="Skills">
            <div className="flex flex-wrap gap-1.5">
              {sidebarSkills.split(",").map((skill, i) => (
                <span key={i} className="text-xs bg-white/60 text-gray-600 px-2 py-0.5 rounded border border-gray-200">
                  {skill.trim()}
                </span>
              ))}
            </div>
          </SidebarSection>
        )}
      </div>

      <div className="w-[70%] p-6 pt-10">
        {sectionOrder.map((key) => (
          <div key={key}>{renderSection(key)}</div>
        ))}

        {isEmptyResume(resume) && (
          <p className="mt-8 text-center text-xs text-gray-400">
            Fill in your details on the left to see a live preview
          </p>
        )}
      </div>
    </div>
  );
}
