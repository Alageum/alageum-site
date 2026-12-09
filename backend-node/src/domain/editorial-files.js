"use strict";

const { createHash } = require("node:crypto");
const { AppError } = require("./errors");
const { readMediaConfig } = require("./media-policy");
const { scanBytes } = require("./media-scanner");
const { lockNativePageAuthority } = require("./page-native-authority");
const { uidFor } = require("./site-editor");

const MAX_BYTES = 10 * 1024 * 1024;
const FILE_KEY = /^[a-f0-9]{64}\.(?:pdf|zip|docx|xlsx)$/;
const fileHref = key => `/api/v1/site-editor/files/${key}`;
const table = db => db.withSchema("b2b").table("editorial_files");

async function ensureEditorialFiles(db) {
  await db.raw(`CREATE TABLE IF NOT EXISTS b2b.editorial_files (
    key text PRIMARY KEY,
    bytes bytea NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`);
}

async function readFile(ctx) {
  const size = Number(ctx.get("content-length"));
  if (!Number.isSafeInteger(size) || size < 5 || size > MAX_BYTES) throw new AppError("file_size", "Выберите файл размером до 10 МБ.", 413);
  const chunks = [];
  let bytes = 0;
  for await (const chunk of ctx.req) {
    bytes += chunk.length;
    if (bytes > size) throw new AppError("file_size", "Размер файла изменился во время загрузки.", 413);
    chunks.push(chunk);
  }
  if (bytes !== size) throw new AppError("file_incomplete", "Файл загрузился не полностью. Повторите загрузку.", 400);
  return Buffer.concat(chunks, size);
}

async function uploadEditorFile(strapi, ctx) {
  ctx.set("Cache-Control", "no-store");
  const id = ctx.state.user?.id, sessionId = ctx.state.session?.id;
  if (ctx.state.isAuthenticated !== true || !id || !sessionId) throw new AppError("cms_session", "Войдите в админку заново.", 401);
  const allowed = async trx => {
    const user = await lockNativePageAuthority(strapi, trx, { adminId: id, sessionId });
    const userAbility = await strapi.admin.services.permission.engine.generateUserAbility(user);
    const checker = strapi.plugin("content-manager").service("permission-checker").create({ userAbility, model: uidFor("documents") });
    if (!checker.can.create() || !checker.can.create(null, "file_url")) throw new AppError("no_permission", "У вас нет права добавлять документы.", 403);
  };
  await strapi.db.transaction(({ trx }) => allowed(trx));
  const extension = ctx.query.ext;
  if (!["pdf", "zip", "docx", "xlsx"].includes(extension) || ctx.get("content-type") !== "application/octet-stream")
    throw new AppError("file_type", "Поддерживаются PDF, ZIP, DOCX и XLSX.", 400);
  const bytes = await readFile(ctx);
  if (extension === "pdf" ? bytes.subarray(0, 5).toString() !== "%PDF-" : bytes.readUInt32BE() !== 0x504b0304)
    throw new AppError("file_type", "Содержимое файла не совпадает с его форматом.", 400);
  await scanBytes(bytes, readMediaConfig().scanner);
  const key = `${createHash("sha256").update(bytes).digest("hex")}.${extension}`;
  await strapi.db.transaction(async ({ trx }) => {
    await allowed(trx);
    await table(trx).insert({ key, bytes }).onConflict("key").ignore();
  });
  ctx.status = 201;
  ctx.body = { href: fileHref(key) };
}

async function downloadEditorFile(strapi, ctx) {
  const { key } = ctx.params;
  if (!FILE_KEY.test(key)) return ctx.notFound();
  const entry = await strapi.documents(uidFor("documents")).findFirst({
    status: "published", filters: { file_url: fileHref(key) }, fields: ["title"],
  });
  if (!entry) return ctx.notFound();
  const file = await table(strapi.db.connection).where({ key }).first("bytes");
  if (!file) return ctx.notFound();
  const ext = key.split(".").at(-1);
  const name = (entry.title || "document").replace(/[\x00-\x1f\x7f/\\]/g, "_").slice(0, 180);
  ctx.set("Cache-Control", "no-store");
  ctx.set("X-Content-Type-Options", "nosniff");
  ctx.set("Content-Disposition", `attachment; filename="document.${ext}"; filename*=UTF-8''${encodeURIComponent(name + "." + ext).replace(/['()*]/g, char => "%" + char.charCodeAt(0).toString(16))}`);
  ctx.type = "application/octet-stream";
  ctx.body = file.bytes;
}

module.exports = { ensureEditorialFiles, uploadEditorFile, downloadEditorFile };
