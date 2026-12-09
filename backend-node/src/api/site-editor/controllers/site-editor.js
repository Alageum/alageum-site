"use strict";
const { listPublished } = require("../../../domain/site-editor");
const { downloadEditorFile } = require("../../../domain/editorial-files");
module.exports = ({ strapi }) => ({
  file: ctx => downloadEditorFile(strapi, ctx),
  async published(ctx) {
    ctx.set("Cache-Control", "no-store");
    try {
      await listPublished(strapi, ctx);
    } catch (error) {
      if (!error.status) throw error;
      ctx.status = error.status;
      ctx.body = { error: error.message };
    }
  },
});
