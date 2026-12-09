"use strict";
const { uploadEditorFile } = require("../../../../domain/editorial-files");
module.exports = ({ strapi }) => ({
  async upload(ctx) {
    try {
      await uploadEditorFile(strapi, ctx);
    } catch (error) {
      if (!error.status) throw error;
      ctx.status = error.status;
      ctx.body = { error: { message: error.message } };
    }
  },
});
