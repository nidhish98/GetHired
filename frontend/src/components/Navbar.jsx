import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const userName = localStorage.getItem("userName") || "User";
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSignOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 navbar-blur no-print">
      <div className="mx-auto flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-2.5">
          <div className="h-5 w-[2px] bg-gradient-to-b from-[#d9c59a] to-[#b89b68] rounded-full" />
          <span className="font-heading text-lg font-semibold tracking-tight bg-gradient-to-r from-[#f4f4f4] via-[#d9c59a] to-[#b89b68] bg-clip-text text-transparent">
            GetHired
          </span>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(!open)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.04] text-gray-400 hover:bg-white/10 hover:text-white transition-all border border-white/[0.06]"
            title="Profile"
          >
            <svg fill="currentColor" viewBox="0 0 24 24" className="h-5 w-5">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-44 rounded-xl border border-white/10 bg-white/5 backdrop-blur-2xl shadow-2xl">
              <div className="px-3 py-2 text-sm text-gray-200 truncate">
                {userName}
              </div>
              <hr className="border-white/5" />
              <button
                onClick={handleSignOut}
                className="w-full px-3 py-2 text-left text-sm text-red-400 hover:bg-white/5 transition-colors rounded-b-xl"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
