"use strict";
module.exports = {
  bootstrap: require("./bootstrap"),
  controllers: { catalog: require("./controllers/catalog"), editorialFile: require("./controllers/editorial-file") },
  routes: { admin: require("./routes/admin") },
};
