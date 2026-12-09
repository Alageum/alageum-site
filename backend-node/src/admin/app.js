import PageBlocksInput from "./components/PageBlocksInput";
import EditorialPreview from "./components/EditorialPreview";
import { wrapPageSelectionBlocks } from "./components/PageSelectionBridge";

export default {
  register(app) {
    app.addFields({ type: "blocks", Component: PageBlocksInput });
    app.customFields.register({
      name: "editorial-file",
      type: "string",
      intlLabel: { id: "alageum.editorial.file", defaultMessage: "Файл для скачивания" },
      intlDescription: { id: "alageum.editorial.file.description", defaultMessage: "PDF, ZIP, DOCX или XLSX" },
      components: { Input: () => import("./components/EditorialFileInput") },
    });
    app.customFields.register({
      name: "catalog-section",
      type: "string",
      intlLabel: { id: "alageum.editorial.catalog-section", defaultMessage: "Подраздел каталога" },
      intlDescription: { id: "alageum.editorial.catalog-section.description", defaultMessage: "Выберите раздел из списка" },
      components: { Input: () => import("./components/CatalogSectionInput") },
    });
  },
  bootstrap(app) {
    const apis = app.getPlugin("content-manager")?.apis;
    if (typeof apis?.addRichTextBlocks !== "function") {
      throw new Error("Page selection bridge requires the native content-manager addRichTextBlocks API");
    }
    apis.addRichTextBlocks(wrapPageSelectionBlocks);
    apis.addEditViewSidePanel([EditorialPreview]);
  },
};
