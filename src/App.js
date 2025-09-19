import React, { useState, useRef, useEffect, useMemo } from "react";

export default function App() {
  const STORAGE_KEY = "wa_templates_v1";

  const defaultTemplates = useMemo(() => [
    { title: "Recordatorio de cita", body: "Hola! Te recordamos tu cita el lunes a las 10:00." },
    { title: "Promoción rápida", body: "¡Hola! Tenemos una promoción disponible. Más info en nuestra web." },
  ], []);

  const [templates, setTemplates] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [editorText, setEditorText] = useState("");
  const [title, setTitle] = useState("");
  const textareaRef = useRef(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length) {
        setTemplates(parsed);
        setSelectedIdx(0);
        setTitle(parsed[0].title);
        setEditorText(parsed[0].body);
        return;
      }
    }
    setTemplates(defaultTemplates);
    setSelectedIdx(0);
    setTitle(defaultTemplates[0].title);
    setEditorText(defaultTemplates[0].body);
  }, [defaultTemplates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  }, [templates]);

  function addTemplate() {
    const newTemplate = { title: "Nueva plantilla", body: "Escribe aquí tu mensaje..." };
    setTemplates(prev => [newTemplate, ...prev]);
    setSelectedIdx(0);
    setTitle(newTemplate.title);
    setEditorText(newTemplate.body);
  }

  function deleteTemplate(idx) {
    setTemplates(prev => {
      const newTemplates = prev.filter((_, i) => i !== idx);
      if (newTemplates.length === 0) {
        setSelectedIdx(null);
        setTitle("");
        setEditorText("");
      } else {
        const newIdx = idx === 0 ? 0 : idx - 1;
        setSelectedIdx(newIdx);
        setTitle(newTemplates[newIdx].title);
        setEditorText(newTemplates[newIdx].body);
      }
      return newTemplates;
    });
  }

  function updateCurrentTemplate() {
    if (selectedIdx === null) return;
    setTemplates(prev => {
      const nt = prev.slice();
      nt[selectedIdx] = { ...nt[selectedIdx], title, body: editorText };
      return nt;
    });
  }

  function buildWhatsAppUrl(text) {
    const encoded = encodeURIComponent(text);
    return {
      intent: `whatsapp://send?text=${encoded}`,
      web: `https://wa.me/?text=${encoded}`,
    };
  }

  function openWhatsApp() {
    if (!editorText.trim()) return;
    const urls = buildWhatsAppUrl(editorText);
    window.open(urls.intent, "_blank");
    setTimeout(() => {
      const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!isMobile) window.open(urls.web, "_blank");
    }, 700);
  }

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(editorText);
    } catch {}
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ width: "30%", borderRight: "1px solid #ddd", padding: "1rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2>Plantillas</h2>
          <button onClick={addTemplate} style={{ padding: "0.3rem 0.6rem", background: "green", color: "white", border: "none", borderRadius: "4px" }}>Nueva</button>
        </div>
        <div>
          {templates.map((t, i) => (
            <div key={i} style={{ border: selectedIdx === i ? "2px solid blue" : "1px solid #ccc", borderRadius: "4px", padding: "0.5rem", marginBottom: "0.5rem" }}>
              <div style={{ fontWeight: "bold", cursor: "pointer" }} onClick={() => { setSelectedIdx(i); setTitle(t.title); setEditorText(t.body); }}>{t.title}</div>
              <div style={{ marginTop: "0.5rem", display: "flex", gap: "0.5rem" }}>
                <button onClick={() => { setSelectedIdx(i); textareaRef.current.focus(); }} style={{ padding: "0.2rem 0.4rem" }}>Editar</button>
                <button onClick={() => deleteTemplate(i)} style={{ padding: "0.2rem 0.4rem", color: "red" }}>Borrar</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ flexGrow: 1, padding: "1rem" }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título de la plantilla" style={{ display: "block", width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }} />
        <textarea ref={textareaRef} value={editorText} onChange={(e) => setEditorText(e.target.value)} rows={6} placeholder="Escribe el cuerpo del mensaje" style={{ display: "block", width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }} />
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
          <button onClick={updateCurrentTemplate} style={{ padding: "0.5rem 1rem", background: "blue", color: "white", border: "none", borderRadius: "4px" }}>Guardar plantilla</button>
          <button onClick={copyToClipboard} style={{ padding: "0.5rem 1rem" }}>Copiar</button>
        </div>
        <div style={{ border: "1px solid #ddd", borderRadius: "4px", padding: "1rem" }}>
          <h3>Vista previa</h3>
          <div style={{ whiteSpace: "pre-wrap", background: "white", border: "1px solid #ccc", padding: "0.5rem", marginTop: "0.5rem" }}>{editorText}</div>
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem" }}>
            <button onClick={openWhatsApp} style={{ padding: "0.5rem 1rem", background: "green", color: "white", border: "none", borderRadius: "4px" }}>Abrir WhatsApp</button>
            <a href={`https://wa.me/?text=${encodeURIComponent(editorText)}`} target="_blank" rel="noreferrer" style={{ padding: "0.5rem 1rem", border: "1px solid #ccc", borderRadius: "4px", textDecoration: "none", display: "inline-block" }}>Abrir en web (wa.me)</a>
          </div>
        </div>
      </div>
    </div>
  );
}





