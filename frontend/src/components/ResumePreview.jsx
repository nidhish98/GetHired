import ClassicTemplate from "./templates/ClassicTemplate";
import ModernTemplate from "./templates/ModernTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import ProfessionalTemplate from "./templates/ProfessionalTemplate";

const TEMPLATES = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  professional: ProfessionalTemplate,
};

export default function ResumePreview({ resume, sectionOrder }) {
  const templateKey = resume.template || "classic";
  const Template = TEMPLATES[templateKey] || ClassicTemplate;
  return <Template resume={resume} sectionOrder={sectionOrder} />;
}
