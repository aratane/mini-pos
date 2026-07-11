const fs = require("fs");
const path = require("path");

const src = path.join(__dirname, "..", "src", "database");
const dest = path.join(__dirname, "..", "dist", "database");

if (!fs.existsSync(dest)) {
  fs.mkdirSync(dest, { recursive: true });
}

fs.readdirSync(src)
  .filter((f) => f.endsWith(".sql"))
  .forEach((f) => {
    fs.copyFileSync(path.join(src, f), path.join(dest, f));
  });
