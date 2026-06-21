import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import ResumePreview from "../components/ResumePreview";

const DEFAULT_ORDER = ["education", "skills", "experience", "projects"];

const WORDS = ["Noticed", "Interviewed", "Shortlisted", "Hired"];

function RotatingWord({ active, onHired }) {
  const [wordIdx, setWordIdx] = useState(-1);
  const [displayedWord, setDisplayedWord] = useState("");
  const [wordState, setWordState] = useState("idle");

  useEffect(() => {
    if (!active || wordIdx !== -1) return;
    setWordIdx(0);
    setDisplayedWord(WORDS[0]);
    setWordState("entering");
  }, [active, wordIdx]);

  useEffect(() => {
    if (wordIdx < 0 || wordIdx >= 3) return;

    if (wordState === "entering") {
      const t = setTimeout(() => setWordState("visible"), 500);
      return () => clearTimeout(t);
    }

    if (wordState === "visible") {
      const t = setTimeout(() => setWordState("exiting"), 1500);
      return () => clearTimeout(t);
    }

    if (wordState === "exiting") {
      const t = setTimeout(() => {
        setWordIdx((i) => i + 1);
        setDisplayedWord(WORDS[wordIdx + 1]);
        setWordState("entering");
      }, 300);
      return () => clearTimeout(t);
    }
  }, [wordIdx, wordState]);

  useEffect(() => {
    if (wordIdx === 3) {
      setWordState("visible");
      onHired?.();
    }
  }, [wordIdx, onHired]);

  return (
    <span className="relative inline-flex items-center justify-center h-[1.2em]">
      <span
        className={`transition-all duration-500 ease-out bg-gradient-to-r from-[#d9c59a] via-[#f2e6c9] to-[#d9c59a] bg-clip-text text-transparent ${
          wordState === "entering"
            ? "opacity-0 translate-y-4 blur-[3px]"
            : wordState === "exiting"
              ? "opacity-0 -translate-y-3 blur-[3px]"
              : "opacity-100 translate-y-0 blur-0"
        }`}
      >
        {displayedWord}
      </span>
    </span>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [downloadResume, setDownloadResume] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [hired, setHired] = useState(false);
  const ctaRef = useRef(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  async function fetchResumes() {
    try {
      const { data } = await api.get("/resumes");
      setResumes(data);
    } catch (err) {
      console.error("Failed to fetch resumes:", err);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this resume?")) return;
    try {
      await api.delete(`/resumes/${id}`);
      fetchResumes();
    } catch (err) {
      console.error("Failed to delete resume:", err);
    }
  }

  async function handleDownload(id) {
    try {
      const { data } = await api.get(`/resumes/${id}`);
      setDownloadResume(data);
      setTimeout(() => window.print(), 100);
    } catch (err) {
      console.error("Failed to download resume:", err);
    }
  }

  function handleCreate() {
    const title = newTitle.trim() || "Untitled Resume";
    setShowDialog(false);
    setNewTitle("");
    navigate("/builder", { state: { title } });
  }

  const magneticMove = useCallback((e) => {
    const btn = ctaRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
  }, []);

  const magneticLeave = useCallback(() => {
    const btn = ctaRef.current;
    if (!btn) return;
    btn.style.transform = "translate(0, 0)";
  }, []);

  return (
    <>
      <main className="no-print">
        <section className="relative pt-28 pb-16">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] pointer-events-none z-0"
            style={{
              background: "radial-gradient(circle, rgba(217,197,154,0.04) 0%, transparent 50%)",
              filter: "blur(100px)",
            }}
            aria-hidden="true"
          />
          <div
            className="absolute top-[18%] right-[12%] w-[350px] h-[350px] pointer-events-none z-0"
            style={{
              background: "radial-gradient(circle, rgba(217,197,154,0.025) 0%, transparent 60%)",
              filter: "blur(70px)",
            }}
            aria-hidden="true"
          />
          <div
            className="absolute top-[18%] right-[12%] w-[350px] h-[350px] pointer-events-none z-0"
            style={{
              background: "radial-gradient(circle, rgba(217,197,154,0.02) 0%, transparent 60%)",
              filter: "blur(70px)",
            }}
            aria-hidden="true"
          />

          {hired && (
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] pointer-events-none z-0 transition-all duration-1000"
              style={{
                background: "radial-gradient(circle, rgba(217,197,154,0.06) 0%, rgba(217,197,154,0.02) 30%, transparent 60%)",
                filter: "blur(100px)",
              }}
              aria-hidden="true"
            />
          )}

          <div className="absolute top-[20%] left-[8%] w-80 h-80 rounded-full border border-[#d9c59a]/[0.02] pointer-events-none z-0 animate-float-ring" aria-hidden="true" />
          <div className="absolute bottom-[15%] right-[10%] w-64 h-64 rounded-full border border-[#d9c59a]/[0.015] pointer-events-none z-0 animate-float-ring-delayed" aria-hidden="true" />

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-[1]">
            <div className="animate-float-3d" style={{ perspective: "1000px" }}>
              <div className="w-[500px] opacity-[0.06] rounded-[20px] border border-white/20 bg-white/[0.04] p-9 backdrop-blur-md" style={{ boxShadow: "0 40px 80px rgba(0,0,0,0.3)" }}>
                <div className="h-3 w-2/3 rounded-full bg-white/30 mb-6" />
                <div className="h-2 w-1/3 rounded-full bg-white/20 mb-8" />
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-2 mb-5">
                    <div className="h-2 w-1/4 rounded-full bg-white/20" />
                    <div className="h-2 w-full rounded-full bg-white/15" />
                    <div className="h-2 w-5/6 rounded-full bg-white/15" />
                    <div className="h-2 w-2/3 rounded-full bg-white/15" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-[3] text-center max-w-6xl mx-auto px-6 animate-fade-in">
              <h1 className="font-heading text-[clamp(2.8rem,10vw,8.75rem)] font-black leading-[0.85] tracking-tight">
                <span className="text-gradient">Build Resumes</span>
                <br />
                <span className="text-gradient">That Get You</span>
                <br />
                <RotatingWord active={true} onHired={() => setHired(true)} />
              </h1>

              <div className="relative mt-16 flex items-center justify-center">
                <div className="absolute w-32 h-32 rounded-full bg-[#d9c59a]/[0.015] blur-[40px] pointer-events-none animate-particle-float" style={{ top: '-60%', left: '-20%', animationDelay: '0s', animationDuration: '6s' }} />
                <div className="absolute w-24 h-24 rounded-full bg-white/[0.01] blur-[30px] pointer-events-none animate-particle-float" style={{ top: '-40%', right: '-15%', animationDelay: '2s', animationDuration: '8s' }} />
                <div className="absolute w-20 h-20 rounded-full bg-[#d9c59a]/[0.01] blur-[25px] pointer-events-none animate-particle-float" style={{ bottom: '-50%', left: '10%', animationDelay: '4s', animationDuration: '7s' }} />

                <button
                  ref={ctaRef}
                  onClick={() => setShowDialog(true)}
                  onMouseMove={magneticMove}
                  onMouseLeave={magneticLeave}
                  className="cta-capsule"
                >
                  <div className="relative flex items-center">
                    <div className="text-left">
                      <div className="font-heading text-lg font-semibold tracking-tight text-white">Build My Resume</div>
                    </div>
                    <div className="cta-arrow-ring">
                      <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4 text-[#d9c59a]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25" />
                      </svg>
                    </div>
                  </div>
                </button>
              </div>
            </div>
        </section>

        {resumes.length > 0 && (
          <section className="pb-28">
            <div className="max-w-6xl mx-auto px-6">
              <div className="flex items-center gap-3 mb-10">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
                <span className="font-heading text-[11px] font-medium tracking-[0.2em] uppercase text-white/20">
                  Your Resumes
                </span>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {resumes.map((resume, idx) => (
                  <div
                    key={resume._id}
                    onClick={() => navigate(`/builder/${resume._id}`)}
                    className="glass-card p-6 cursor-pointer group animate-scale-in"
                    style={{ animationDelay: `${0.1 + idx * 0.06}s` }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="rounded-xl bg-white/[0.04] p-3 shrink-0 border border-white/[0.04]">
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5 text-gray-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-heading font-semibold text-sm truncate text-gray-100 group-hover:text-white transition-colors">{resume.title}</h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Updated {new Date(resume.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center gap-2 pt-4 border-t border-white/[0.04]">
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/builder/${resume._id}`); }}
                        className="flex-1 rounded-xl bg-white/[0.04] py-2 text-xs font-medium text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                      >
                        Edit
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDownload(resume._id); }}
                        className="flex-1 rounded-xl bg-white/[0.04] py-2 text-xs font-medium text-gray-400 hover:bg-white/10 hover:text-white transition-all"
                      >
                        Download
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(resume._id); }}
                        className="rounded-xl bg-white/[0.04] px-3 py-2 text-xs font-medium text-red-400/70 hover:bg-red-500/10 hover:text-red-400 transition-all"
                      >
                        <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {resumes.length === 0 && (
          <section className="pb-28">
            <div className="max-w-6xl mx-auto px-6">
              <div className="glass-card p-16 text-center animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
                <div className="w-14 h-14 rounded-2xl bg-white/[0.03] flex items-center justify-center mx-auto border border-white/[0.04]">
                  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="h-7 w-7 text-gray-600">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                  </svg>
                </div>
                <p className="mt-4 text-base font-medium text-gray-400">No resumes yet</p>
                <p className="mt-1 text-sm text-gray-500">Create your first resume to get started.</p>
              </div>
            </div>
          </section>
        )}
      </main>

      <div id="print-area" style={{ display: "none" }}>
        {downloadResume && <ResumePreview resume={downloadResume} sectionOrder={DEFAULT_ORDER} />}
      </div>

      {showDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-fade-in">
            <h2 className="font-heading text-lg font-semibold text-gray-100">Name your resume</h2>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Software Engineer Resume"
              className="input-glass mt-4 block w-full rounded-xl px-3 py-2.5 text-sm"
              autoFocus
              onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); if (e.key === "Escape") setShowDialog(false); }}
            />
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => { setShowDialog(false); setNewTitle(""); }}
                className="rounded-xl px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                className="btn-gradient rounded-xl px-4 py-2 text-sm font-medium"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
