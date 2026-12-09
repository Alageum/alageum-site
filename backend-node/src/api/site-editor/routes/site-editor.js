"use strict";
module.exports = { routes: [
  { method: "GET", path: "/site-editor/files/:key", handler: "site-editor.file", config: { auth: false } },
  { method: "GET", path: "/site-editor/:section", handler: "site-editor.published", config: { auth: false } },
] };
