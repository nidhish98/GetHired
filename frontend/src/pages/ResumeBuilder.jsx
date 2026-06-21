import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import ResumeForm from "../components/ResumeForm";
import ResumePreview from "../components/ResumePreview";
import TemplateSelector from "../components/TemplateSelector";

function createEmptyResume(title) {
  return {
    title: title || "Untitled Resume",
    personalInfo: { fullName: "", email: "", phone: "", linkedin: "", github: "" },
    education: [{ college: "", degree: "", cgpa: "", startYear: "", endYear: "" }],
    experience: [{ company: "", role: "", description: "" }],
    projects: [{ name: "", technologies: "", description: "" }],
    skills: "",
    template: "classic",
  };
}

const DEFAULT_ORDER = ["education", "skills", "experience", "projects"];

const SECTION_LABELS = {
  education: "Education",
  skills: "Skills",
  experience: "Experience",
  projects: "Projects",
};

function UnsavedDialog({ onSave, onDiscard, onCancel, saving }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="glass-panel rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-fade-in">
        <h2 className="font-heading text-lg font-semibold text-gray-100">Unsaved changes</h2>
        <p className="mt-2 text-sm text-gray-400">
          You have unsaved changes. What would you like to do?
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={onSave}
            disabled={saving}
            className="btn-gradient rounded-xl px-4 py-2.5 text-sm font-medium disabled:opacity-50"
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Saving...
              </span>
            ) : (
              "Save & Go Back"
            )}
          </button>
          <button
            onClick={onDiscard}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-white/5 transition-colors"
          >
            Discard & Go Back
          </button>
          <button
            onClick={onCancel}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ResumeBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [resume, setResume] = useState(
    createEmptyResume(location.state?.title)
  );
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [showBackDialog, setShowBackDialog] = useState(false);
  const [sectionOrder, setSectionOrder] = useState(DEFAULT_ORDER);
  const [lastSaved, setLastSaved] = useState(null);
  const isEditing = Boolean(id);

  useEffect(() => {
    if (!id) return;
    async function load() {
      try {
        const { data } = await api.get(`/resumes/${id}`);
        setResume(data);
      } catch (err) {
        console.error("Failed to load resume:", err);
        navigate("/");
      }
    }
    load();
  }, [id, navigate]);

  function updateResume(updated) {
    setResume((prev) => ({ ...prev, ...updated }));
    setDirty(true);
  }

  const handleReorder = useCallback((dragIndex, dropIndex) => {
    setSectionOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(dropIndex, 0, moved);
      return next;
    });
    setDirty(true);
  }, []);

  async function handleSave(redirectTo) {
    setSaving(true);
    try {
      if (isEditing) {
        await api.put(`/resumes/${id}`, resume);
      } else {
        const { data } = await api.post("/resumes", resume);
        if (!redirectTo) {
          navigate(`/builder/${data._id}`, { replace: true });
        }
      }
      setLastSaved(new Date());
      setDirty(false);
      if (redirectTo) navigate(redirectTo);
    } catch (err) {
      console.error("Failed to save resume:", err);
    } finally {
      setSaving(false);
    }
  }

  function handleDownload() {
    window.print();
  }

  function handleBack() {
    if (dirty) {
      setShowBackDialog(true);
    } else {
      navigate("/");
    }
  }

  async function handleBackSave() {
    await handleSave("/");
    setShowBackDialog(false);
  }

  function handleBackDiscard() {
    setDirty(false);
    setShowBackDialog(false);
    navigate("/");
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <div className="no-print flex w-1/2 flex-col border-r border-white/[0.04]">
        <div className="flex items-center justify-between border-b border-white/[0.04] px-6 py-3 bg-white/[0.02] backdrop-blur-md">
          <button
            onClick={handleBack}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors"
          >
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
            Back
          </button>

          <div className="flex items-center gap-3">
            {lastSaved && (
              <span className="text-xs text-gray-500">
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-gradient rounded-xl px-5 py-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                  Save
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="mb-6">
              <h2 className="font-heading text-lg font-semibold text-gray-100">{resume.title}</h2>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
                {sectionOrder.map((key, i) => (
                  <span key={key} className="flex items-center gap-1.5">
                    <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-white/[0.06] text-[10px] font-medium text-gray-300">
                      {i + 1}
                    </span>
                    {SECTION_LABELS[key]}
                    {i < sectionOrder.length - 1 && (
                      <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-3 w-3 text-gray-600">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                      </svg>
                    )}
                  </span>
                ))}
              </div>
            </div>
            <ResumeForm
              resume={resume}
              onChange={updateResume}
              sectionOrder={sectionOrder}
              onReorder={handleReorder}
            />
          </div>
        </div>
      </div>

      <div className="flex w-1/2 flex-col">
        <div className="flex items-center justify-between border-b border-white/[0.04] px-6 py-3 bg-white/[0.02] backdrop-blur-md">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{resume.title}</p>
          <button
            onClick={handleDownload}
            className="rounded-xl bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/15 transition-all"
          >
            Download PDF
          </button>
        </div>
        <div className="flex-none px-6 pt-3 pb-2 border-b border-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-gray-500">Template</span>
          </div>
          <div className="mt-2">
            <TemplateSelector
              selected={resume.template || "classic"}
              onSelect={(t) => updateResume({ template: t })}
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[700px] p-6">
            <div id="print-area" className="rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
              <ResumePreview resume={resume} sectionOrder={sectionOrder} />
            </div>
          </div>
        </div>
      </div>

      {showBackDialog && (
        <UnsavedDialog
          onSave={handleBackSave}
          onDiscard={handleBackDiscard}
          onCancel={() => setShowBackDialog(false)}
          saving={saving}
        />
      )}
    </div>
  );
}
