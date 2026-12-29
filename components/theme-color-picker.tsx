"use client";
import { useEffect, useState } from "react";
import { Palette } from "lucide-react";

const colors = [
  { name: "Cinema Red", value: "#ed1c2e", light: "#ff6874" },
  { name: "Ocean Blue", value: "#3b82f6", light: "#93c5fd" },
  { name: "Violet", value: "#8b5cf6", light: "#c4b5fd" },
  { name: "Emerald", value: "#10b981", light: "#6ee7b7" },
  { name: "Gold", value: "#d6a640", light: "#f5d58a" },
];

export function ThemeColorPicker() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(colors[0].value);
  useEffect(() => {
    const saved = window.localStorage.getItem("smc-theme-color");
    const choice = colors.find((color) => color.value === saved) || colors[0];
    setSelected(choice.value);
    document.documentElement.style.setProperty("--accent", choice.value);
    document.documentElement.style.setProperty("--accent-2", choice.light);
  }, []);
  function choose(color: typeof colors[number]) {
    setSelected(color.value);
    document.documentElement.style.setProperty("--accent", color.value);
    document.documentElement.style.setProperty("--accent-2", color.light);
    window.localStorage.setItem("smc-theme-color", color.value);
    setOpen(false);
  }
  return (
    <div className="theme-color-picker">
      <button type="button" className="theme-picker-trigger" aria-label="Change website colour" aria-expanded={open} onClick={() => setOpen((value) => !value)}><Palette size={17}/><span>Colour</span></button>
      {open ? <div className="theme-picker-popover" role="group" aria-label="Choose accent colour">
        <strong>Choose your colour</strong>
        <div>{colors.map((color) => <button key={color.value} type="button" title={color.name} aria-label={color.name} aria-pressed={selected === color.value} className={selected === color.value ? "selected" : ""} style={{ backgroundColor: color.value }} onClick={() => choose(color)} />)}</div>
      </div> : null}
    </div>
  );
}
