import { useEffect, useMemo, useRef, useState } from "react";
import { COUNTRIES, flagUrl, getCountry } from "../lib/countries";

export default function CountrySelect({ value, onChange, required, counts = {}, max = Infinity }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef(null);
  const selected = getCountry(value);

  useEffect(() => {
    if (!open) return;
    const off = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", off); document.removeEventListener("keydown", esc); };
  }, [open]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(s)) : COUNTRIES;
  }, [q]);

  const isFull = (c) => (counts[c.code] || 0) >= max && c.code !== value;
  const pick = (c) => {
    if (isFull(c)) return; onChange(c.code); setOpen(false); setQ(""); };

  return (
    <div className="cselect" ref={box}>
      <button type="button" className={`cselect-btn ${selected ? "" : "empty"}`} onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open}>
        {selected ? (
          <><img src={flagUrl(selected.code)} srcSet={`${flagUrl(selected.code, 80)} 2x`} alt="" /> {selected.name}</>
        ) : "Select country"}
        <span className="caret">▾</span>
      </button>
      {/* hidden input so native "required" validation works */}
      <input className="cselect-req" tabIndex={-1} required={required} value={value || ""} onChange={() => {}} aria-hidden="true" />
      {open && (
        <div className="cselect-pop">
          <input autoFocus className="cselect-search" placeholder="Search country…" value={q} onChange={(e) => setQ(e.target.value)} />
          <ul role="listbox">
            {list.map((c) => (
              <li key={c.code} role="option" aria-selected={c.code === value} aria-disabled={isFull(c)} className={`${c.code === value ? "on" : ""} ${isFull(c) ? "full" : ""}`} onClick={() => pick(c)}>
                <img src={flagUrl(c.code)} srcSet={`${flagUrl(c.code, 80)} 2x`} alt="" loading="lazy" />
                {c.name}
                {max !== Infinity && <span className="ccount">{isFull(c) ? "Full" : `${counts[c.code] || 0}/${max}`}</span>}
              </li>
            ))}
            {list.length === 0 && <li className="none">No country found</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
