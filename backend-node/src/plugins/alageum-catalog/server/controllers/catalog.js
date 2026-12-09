"use strict";
const { AppError } = require("../../../../domain/errors");
const { randomUUID } = require("node:crypto");
module.exports = ({ strapi }) => {
  const handler =
    (method, ...args) =>
    async (ctx) => {
      ctx.set("Cache-Control", "private, no-store");
      try {
        await strapi.alageum.cmsCatalog[method](ctx, ...args);
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        ctx.status = error.status;
        ctx.body = {
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
            request_id: ctx.state.requestId || null,
          },
        };
      }
    };
  return {
    list: handler("list", true),
    get: handler("get", true),
    categories: handler("categoryList", true),
    create: async ctx => {
      const data = ctx.request.body;
      if (data && typeof data === "object" && !Array.isArray(data) && data.public_key === undefined && data.slug === undefined) {
        const key = `equipment-${randomUUID()}`;
        ctx.request.body = { ...data, public_key: key, slug: key };
      }
      await handler("create")(ctx);
    },
    update: handler("update"),
    hide: handler("update", "hide"),
    restore: handler("update", "restore"),
    mediaOptions: handler("mediaOptions"),
    mediaPreview: handler("mediaPreview"),
  };
};
