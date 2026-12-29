import jsonServer from "json-server";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "src", "JSON", "HumanResources");
const PORT = 3001;
const server = jsonServer.create();
server.use(jsonServer.defaults()); 
const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"));
files.forEach((file) => {
  const name = path.basename(file, ".json");
  const router = jsonServer.router(path.join(DATA_DIR, file));
  server.use(`/${name}`, (req, res, next) => {
    req.url = `/${name}${req.url}`;
    router(req, res, next);
  });

  console.log(`  http://localhost:${PORT}/${name}  <-  ${file}`);
});
server.listen(PORT, () => {
  console.log(`\nJSON server is running on port ${PORT}\n`);
});