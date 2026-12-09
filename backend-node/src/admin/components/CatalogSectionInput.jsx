import React, { forwardRef, useId } from "react";
import { useField } from "@strapi/admin/strapi-admin";
import sections from "../catalog-subsections.json";

const CatalogSectionInput = forwardRef(function CatalogSectionInput({ name, value, onChange, disabled, required, error }, ref) {
  const id = useId();
  const titleName = name.replace(/\.target$/, ".title");
  const title = useField(titleName);

  function select(event) {
    const target = event.target.value;
    const section = sections.find(item => item.target === target);
    onChange({ target: { name, type: "string", value: target } });
    if (!title.value && section) title.onChange(titleName, section.title);
  }

  return <div>
    <label htmlFor={id} style={{ fontWeight: 600 }}>Подраздел каталога{required ? " *" : ""}</label>
    <select id={id} ref={ref} value={value || ""} disabled={disabled} onChange={select} style={{ width: "100%", marginBlock: 8 }}>
      <option value="">Выберите подраздел</option>
      {sections.map(section => <option key={section.target} value={section.target}>{section.title}</option>)}
    </select>
    {error && <p role="alert">{error}</p>}
  </div>;
});

export default CatalogSectionInput;
