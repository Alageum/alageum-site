import React, { useState } from "react";
import { useForm } from "@strapi/admin/strapi-admin";
import { Box, Typography } from "@strapi/design-system";

const LANGUAGES = ["RU", "KZ", "EN", "CN", "UZ"];
const SOURCE_LANGUAGE = { ru: "RU", kk: "KZ", en: "EN", zh: "CN", uz: "UZ" };

function plainText(node) {
  return node?.type === "text" ? node.text : node?.children?.map(plainText).join("") || "";
}

function DraftPreview() {
  const values = useForm("EditorialDraftPreview", state => state.values);
  const original = SOURCE_LANGUAGE[values.locale_code] || "RU";
  const [language, setLanguage] = useState("");
  const current = language || original;
  const copy = current === original ? values : values.translations?.find(item => item.language === current);
  return <Box padding={4}>
    <label>Язык предпросмотра
      <select value={current} onChange={event => setLanguage(event.target.value)} style={{ width: "100%", marginBlock: 8 }}>
        {LANGUAGES.map(code => <option key={code} value={code}>{code}</option>)}
      </select>
    </label>
    {copy?.title ? <article lang={{RU:"ru", KZ:"kk", EN:"en", CN:"zh", UZ:"uz"}[current]}>
      <Typography as="h3" variant="omega" fontWeight="bold">{copy.title}</Typography>
      {(copy.summary || copy.description) && <p style={{ marginBlock: 8 }}>{copy.summary || copy.description}</p>}
      {copy.body?.length > 0 && <details><summary>Текст</summary>
        {copy.body.map((block, index) => <p key={index} style={{ marginTop: 8 }}>{plainText(block)}</p>)}
      </details>}
    </article> : <Typography as="p">Текст на этом языке ещё не заполнен.</Typography>}
  </Box>;
}

export default function EditorialPreview({ model }) {
  if (model !== "api::news-article.news-article" && !model?.startsWith("api::site-editor.")) return null;
  return { title: "Предпросмотр текста", content: <DraftPreview /> };
}
