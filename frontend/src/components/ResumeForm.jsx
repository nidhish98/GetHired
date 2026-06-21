import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import DraggableSection from "./DraggableSection";
import FormattedTextarea from "./FormattedTextarea";
import api from "../api/axios";

function AddIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3.5 w-3.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-3.5 w-3.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
  );
}

function Input({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-glass block w-full px-3 py-2 text-sm"
      />
    </div>
  );
}

const sectionHeadings = {
  education: "Education",
  skills: "Skills",
  experience: "Experience",
  projects: "Projects",
};

function ItemSection({ heading, isEmptyItem, onAdd, children }) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold text-gray-100">{heading}</h2>
        <button
          onClick={() => onAdd(isEmptyItem)}
          className="flex items-center gap-1 text-sm font-medium text-gray-300 hover:text-white transition-colors"
        >
          <AddIcon />
          Add
        </button>
      </div>
      {children}
    </section>
  );
}

function ItemCard({ sectionKey, index, onRemove, children }) {
  return (
    <div className="glass-card rounded-2xl p-4 mb-3">
      <div className="mb-3 flex justify-end">
        <button onClick={() => onRemove(sectionKey, index)} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors">
          <DeleteIcon />
          Remove
        </button>
      </div>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

export default function ResumeForm({ resume, onChange, sectionOrder, onReorder }) {
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragStart(event) {
    setActiveId(event.active.id);
  }

  function handleDragEnd(event) {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sectionOrder.indexOf(active.id);
    const newIndex = sectionOrder.indexOf(over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onReorder(oldIndex, newIndex);
    }
  }

  function updatePersonal(field, value) {
    onChange({
      personalInfo: { ...resume.personalInfo, [field]: value },
    });
  }

  function updateArray(section, index, field, value) {
    const updated = [...resume[section]];
    updated[index] = { ...updated[index], [field]: value };
    onChange({ [section]: updated });
  }

  function addItem(section, emptyItem) {
    onChange({ [section]: [...resume[section], emptyItem] });
  }

  function removeItem(section, index) {
    const updated = resume[section].filter((_, i) => i !== index);
    onChange({ [section]: updated });
  }

  const [generating, setGenerating] = useState(null);

  async function handleGenerate(type, index, keywords) {
    setGenerating({ section: type, index });
    try {
      const { data } = await api.post("/ai/generate", { type, ...keywords });
      updateArray(type, index, "description", data.description);
    } catch (err) {
      console.error("AI generate failed:", err);
    } finally {
      setGenerating(null);
    }
  }

  const sections = {
    education: (
      <ItemSection heading="Education" isEmptyItem={{ college: "", degree: "", cgpa: "", startYear: "", endYear: "" }} onAdd={(item) => addItem("education", item)}>
        {resume.education.map((edu, i) => (
          <ItemCard key={i} sectionKey="education" index={i} onRemove={removeItem}>
            <Input label="College" value={edu.college} onChange={(v) => updateArray("education", i, "college", v)} />
            <Input label="Degree" value={edu.degree} onChange={(v) => updateArray("education", i, "degree", v)} />
            <div className="grid grid-cols-3 gap-3">
              <Input label="CGPA" value={edu.cgpa} onChange={(v) => updateArray("education", i, "cgpa", v)} />
              <Input label="Start Year" value={edu.startYear} onChange={(v) => updateArray("education", i, "startYear", v)} />
              <Input label="End Year" value={edu.endYear} onChange={(v) => updateArray("education", i, "endYear", v)} />
            </div>
          </ItemCard>
        ))}
      </ItemSection>
    ),

    skills: (
      <section>
        <h2 className="font-heading text-base font-semibold text-gray-100 mb-4">Skills</h2>
        <div className="glass-card rounded-2xl p-4">
          <Input
            label="Skills (comma separated)"
            value={resume.skills}
            onChange={(v) => onChange({ skills: v })}
          />
        </div>
      </section>
    ),

    experience: (
      <ItemSection heading="Experience" isEmptyItem={{ company: "", role: "", description: "" }} onAdd={(item) => addItem("experience", item)}>
        {resume.experience.map((exp, i) => (
          <ItemCard key={i} sectionKey="experience" index={i} onRemove={removeItem}>
            <Input label="Company" value={exp.company} onChange={(v) => updateArray("experience", i, "company", v)} />
            <Input label="Role" value={exp.role} onChange={(v) => updateArray("experience", i, "role", v)} />
            <FormattedTextarea
              label="Description"
              value={exp.description}
              onChange={(v) => updateArray("experience", i, "description", v)}
              onGenerate={() => handleGenerate("experience", i, { company: exp.company, role: exp.role })}
              generating={generating?.section === "experience" && generating?.index === i}
            />
          </ItemCard>
        ))}
      </ItemSection>
    ),

    projects: (
      <ItemSection heading="Projects" isEmptyItem={{ name: "", technologies: "", description: "" }} onAdd={(item) => addItem("projects", item)}>
        {resume.projects.map((proj, i) => (
          <ItemCard key={i} sectionKey="projects" index={i} onRemove={removeItem}>
            <Input label="Project Name" value={proj.name} onChange={(v) => updateArray("projects", i, "name", v)} />
            <Input label="Technologies" value={proj.technologies} onChange={(v) => updateArray("projects", i, "technologies", v)} />
            <FormattedTextarea
              label="Description"
              value={proj.description}
              onChange={(v) => updateArray("projects", i, "description", v)}
              onGenerate={() => handleGenerate("projects", i, { name: proj.name, technologies: proj.technologies })}
              generating={generating?.section === "projects" && generating?.index === i}
            />
          </ItemCard>
        ))}
      </ItemSection>
    ),
  };

  return (
    <div className="space-y-6">
      <section>
        <h2 className="font-heading text-base font-semibold text-gray-100 mb-4">Personal Information</h2>
        <div className="glass-card rounded-2xl p-4">
          <div className="space-y-3">
            <Input label="Full Name" value={resume.personalInfo.fullName} onChange={(v) => updatePersonal("fullName", v)} />
            <Input label="Email" value={resume.personalInfo.email} onChange={(v) => updatePersonal("email", v)} />
            <Input label="Phone" value={resume.personalInfo.phone} onChange={(v) => updatePersonal("phone", v)} />
            <Input label="LinkedIn URL" value={resume.personalInfo.linkedin} onChange={(v) => updatePersonal("linkedin", v)} />
            <Input label="GitHub URL" value={resume.personalInfo.github} onChange={(v) => updatePersonal("github", v)} />
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-gray-500 border-t border-white/[0.04] pt-5">
        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
        </svg>
        <span>Grab the <span className="font-medium text-gray-400">⠿</span> handle to reorder sections</span>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sectionOrder}
          strategy={verticalListSortingStrategy}
        >
          {sectionOrder.map((key) => (
            <DraggableSection key={key} id={key}>
              {sections[key]}
            </DraggableSection>
          ))}
        </SortableContext>

        <DragOverlay>
          {activeId ? (
            <div className="glass-card rounded-2xl p-4 shadow-2xl">
              <h2 className="font-heading text-base font-semibold text-gray-100">{sectionHeadings[activeId]}</h2>
              <p className="mt-1 text-xs text-gray-500">Drag to reorder</p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
