import React, { forwardRef, useId, useRef, useState } from "react";
import { useAuth } from "@strapi/strapi/admin";

const EditorialFileInput = forwardRef(function EditorialFileInput({ name, value, onChange, disabled, error, required }, ref) {
  const id = useId();
  const token = useAuth("EditorialFileInput", auth => auth.token);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const pending = useRef(false);
  const currentName = useRef(null);
  const setValue = next => onChange({ target: { name, type: "string", value: next } });

  async function upload(event) {
    const file = event.target.files[0];
    if (!file || pending.current) return;
    const extension = file.name.split(".").at(-1).toLowerCase();
    if (!["pdf", "zip", "docx", "xlsx"].includes(extension) || file.size > 10 * 1024 * 1024) {
      setMessage("Выберите PDF, ZIP, DOCX или XLSX размером до 10 МБ.");
      event.target.value = "";
      return;
    }
    pending.current = true;
    setBusy(true);
    setMessage("");
    try {
      const api = window.strapi.backendURL.replace(/\/$/, "");
      const response = await fetch(`${api}/alageum-catalog/editorial-files?ext=${extension}`, {
        method: "POST", credentials: "include", redirect: "error",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/octet-stream" },
        body: file,
      });
      const result = await response.json();
      if (!response.ok || !result.href) throw new Error(result.error?.message || "Не удалось загрузить файл.");
      currentName.current = file.name;
      setValue(result.href);
    } catch (failure) {
      setMessage(failure.message || "Не удалось загрузить файл. Попробуйте ещё раз.");
    } finally {
      event.target.value = "";
      pending.current = false;
      setBusy(false);
    }
  }

  return <div>
    <label htmlFor={id} style={{ fontWeight: 600 }}>Файл{required ? " *" : ""}</label>
    <p style={{ marginBlock: 8 }}>{value ? currentName.current || "Файл прикреплён" : "Выберите файл для скачивания на сайте."}</p>
    <input id={id} ref={ref} type="file" accept=".pdf,.zip,.docx,.xlsx" disabled={disabled || busy} onChange={upload} />
    {busy && <p role="status">Загружаем и проверяем файл…</p>}
    {(message || error) && <p role="alert">{message || error}</p>}
    <details style={{ marginTop: 8 }}>
      <summary>Или указать ссылку</summary>
      <input type="text" value={value || ""} disabled={disabled || busy} onChange={event => setValue(event.target.value)}
        aria-label="Ссылка на готовый документ" placeholder="https://…" style={{ width: "100%" }} />
    </details>
  </div>;
});

export default EditorialFileInput;
