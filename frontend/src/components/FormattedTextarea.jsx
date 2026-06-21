import { useRef } from "react";

export default function FormattedTextarea({ label, value, onChange, onGenerate, generating }) {
  const textareaRef = useRef(null);

  function wrapFormat(prefix, suffix) {
    const ta = textareaRef.current;
    if (!ta) return;

    ta.focus();
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = value.substring(start, end);
    const before = value.substring(0, start);
    const after = value.substring(end);

    const newText = selected
      ? before + prefix + selected + suffix + after
      : prefix + value + suffix;

    onChange(newText);

    requestAnimationFrame(() => {
      ta.focus();
      if (selected) {
        ta.setSelectionRange(
          start + prefix.length,
          start + prefix.length + selected.length
        );
      } else {
        const pos = prefix.length + value.length + suffix.length;
        ta.setSelectionRange(pos, pos);
      }
    });
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => wrapFormat("**", "**")}
            className="rounded-lg border border-white/10 px-2 py-0.5 text-xs font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            title="Bold"
          >
            B
          </button>
          <button
            type="button"
            onClick={() => wrapFormat("*", "*")}
            className="rounded-lg border border-white/10 px-2 py-0.5 text-xs italic text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            title="Italic"
          >
            I
          </button>
          {onGenerate && (
            <button
              type="button"
              onClick={onGenerate}
              disabled={generating}
              className="rounded-lg border border-white/10 px-2 py-0.5 text-xs text-gray-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-40"
              title="Generate with AI"
            >
              {generating ? "..." : "✨ Generate"}
            </button>
          )}
        </div>
      </div>
      <textarea
        ref={textareaRef}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="input-glass block w-full px-3 py-2 text-sm resize-none"
      />
    </div>
  );
}
