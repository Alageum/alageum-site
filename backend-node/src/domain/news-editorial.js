"use strict";
const { editorialMiddleware: createEditorialMiddleware } = require("./page-editorial");
const { UID, FIELDS, POPULATE, validateNews, validatePersisted } = require("./news");
const { randomBytes } = require("node:crypto");
// Reuse the audited transaction, fresh native session/grant locks, field-level
// permissions and native draft/publish semantics. Business JWTs never authorize writes.
function editorialMiddleware(strapi, recordAudit) {
  return createEditorialMiddleware(strapi, recordAudit, {
    uid: UID, fields: FIELDS, entity: "news", validate: validateNews, validatePersisted, populate: POPULATE,
    async prepare(context) {
      if (context.action !== "create" || context.params.data.slug) return;
      const candidate = await strapi.plugin("content-manager").service("uid").generateUIDField({
        contentTypeUID: UID, field: "slug", data: context.params.data,
      });
      const stem = candidate.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 140).replace(/^-+|-+$/g, "");
      context.params.data.slug = `${stem || "news"}-${randomBytes(6).toString("hex")}`;
    },
  });
}
module.exports = { editorialMiddleware };
