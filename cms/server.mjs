import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import express from "express";
import multer from "multer";
import sharp from "sharp";

const cmsDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(cmsDir, "..");
const productsFile = path.join(projectRoot, "src", "data", "products.generated.json");
const categoriesFile = path.join(projectRoot, "src", "data", "categories.generated.json");
const contentFile = path.join(projectRoot, "src", "data", "cms-content.json");
const uploadRoot = path.join(projectRoot, "public", "products", "cms");
const backupRoot = path.join(projectRoot, "cms", "backups");
const tempRoot = path.join(projectRoot, "cms", ".uploads");

const port = Number(process.env.CMS_PORT || 3001);
const username = process.env.CMS_USERNAME || "admin";
const password = process.env.CMS_PASSWORD;
const sessionSecret = process.env.CMS_SESSION_SECRET;
const cookieSecure = process.env.CMS_COOKIE_SECURE !== "false";

if (!password || password.length < 12 || !sessionSecret || sessionSecret.length < 32) {
  console.error("CMS_PASSWORD (12+ characters) and CMS_SESSION_SECRET (32+ characters) are required.");
  process.exit(1);
}

await fs.mkdir(uploadRoot, { recursive: true });
await fs.mkdir(backupRoot, { recursive: true });
await fs.mkdir(tempRoot, { recursive: true });

const app = express();
const upload = multer({
  dest: tempRoot,
  limits: { fileSize: 15 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    callback(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype));
  },
});

const sessions = new Map();
let publishState = { status: "idle", startedAt: null, finishedAt: null, message: "" };
let writeQueue = Promise.resolve();

app.disable("x-powered-by");
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: false }));

function cookies(request) {
  return Object.fromEntries(
    String(request.headers.cookie || "")
      .split(";")
      .map((value) => value.trim().split("="))
      .filter(([key]) => key)
      .map(([key, value]) => [key, decodeURIComponent(value || "")]),
  );
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sessionSignature(token) {
  return crypto.createHmac("sha256", sessionSecret).update(token).digest("hex");
}

function createSession() {
  const token = crypto.randomBytes(32).toString("hex");
  const value = `${token}.${sessionSignature(token)}`;
  sessions.set(token, Date.now() + 12 * 60 * 60 * 1000);
  return value;
}

function authenticated(request) {
  const value = cookies(request).ppm_cms_session || "";
  const [token, signature] = value.split(".");
  if (!token || !signature || !safeEqual(signature, sessionSignature(token))) return false;
  const expires = sessions.get(token);
  if (!expires || expires < Date.now()) {
    sessions.delete(token);
    return false;
  }
  sessions.set(token, Date.now() + 12 * 60 * 60 * 1000);
  return true;
}

function requireAuth(request, response, next) {
  if (!authenticated(request)) return response.status(401).json({ error: "Authentication required" });
  next();
}

function verifyOrigin(request, response, next) {
  const origin = request.headers.origin;
  const host = request.headers.host;
  if (origin && host && !origin.endsWith(`://${host}`)) {
    return response.status(403).json({ error: "Invalid request origin" });
  }
  next();
}

function slugify(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function readJson(file) {
  return JSON.parse(await fs.readFile(file, "utf8"));
}

async function writeJsonAtomic(file, data) {
  const temporary = `${file}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await fs.rename(temporary, file);
}

async function backup(file, label) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await fs.copyFile(file, path.join(backupRoot, `${label}-${stamp}.json`));
}

function queueWrite(task) {
  writeQueue = writeQueue.then(task, task);
  return writeQueue;
}

function normalizeList(value) {
  if (Array.isArray(value)) return value.map(String).map((item) => item.trim()).filter(Boolean);
  return String(value || "").split(",").map((item) => item.trim()).filter(Boolean);
}

function normalizeProduct(input, existing = {}) {
  const name = String(input.name || "").trim();
  const categoryId = String(input.categoryId || "").trim();
  if (!name || !categoryId) throw new Error("Product name and category are required.");
  const slug = slugify(input.slug || `${name}-${categoryId}`);
  const id = String(existing.id || input.id || `${categoryId}-${slugify(name)}`);
  return {
    ...existing,
    id,
    slug,
    name,
    shortName: String(input.shortName || name).trim(),
    categoryId,
    categoryName: String(input.categoryName || existing.categoryName || "").trim(),
    sourceFolder: String(existing.sourceFolder || "CMS"),
    sourceFiles: Array.isArray(existing.sourceFiles) ? existing.sourceFiles : [],
    capacities: normalizeList(input.capacities),
    applications: normalizeList(input.applications),
    material: String(input.material || "PET").trim(),
    images: Array.isArray(existing.images) ? existing.images : [],
    description: String(input.description || "").trim(),
    searchableText: `${name} ${input.categoryName || ""} ${normalizeList(input.capacities).join(" ")} ${normalizeList(input.applications).join(" ")}`.toLowerCase(),
    isCollection: Boolean(input.isCollection),
    isFeatured: Boolean(input.isFeatured),
    sortOrder: Number.isFinite(Number(input.sortOrder)) ? Number(input.sortOrder) : 9999,
  };
}

app.post("/api/cms/login", verifyOrigin, (request, response) => {
  if (!safeEqual(request.body.username || "", username) || !safeEqual(request.body.password || "", password)) {
    return response.status(401).json({ error: "Invalid username or password" });
  }
  const session = createSession();
  response.setHeader(
    "Set-Cookie",
    `ppm_cms_session=${encodeURIComponent(session)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${cookieSecure ? "; Secure" : ""}`,
  );
  response.json({ ok: true, username });
});

app.post("/api/cms/logout", verifyOrigin, (request, response) => {
  const [token] = String(cookies(request).ppm_cms_session || "").split(".");
  sessions.delete(token);
  response.setHeader("Set-Cookie", "ppm_cms_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0");
  response.json({ ok: true });
});

app.get("/api/cms/session", (request, response) => {
  response.json({ authenticated: authenticated(request), username: authenticated(request) ? username : null });
});

app.get("/api/cms/products", requireAuth, async (_request, response, next) => {
  try {
    const [products, categories] = await Promise.all([readJson(productsFile), readJson(categoriesFile)]);
    response.json({ products, categories });
  } catch (error) {
    next(error);
  }
});

app.post("/api/cms/products", requireAuth, verifyOrigin, async (request, response, next) => {
  try {
    const saved = await queueWrite(async () => {
      const products = await readJson(productsFile);
      const categories = await readJson(categoriesFile);
      const category = categories.find((item) => item.id === request.body.categoryId);
      if (!category) throw new Error("Select a valid category.");
      const duplicate = products.find((item) => item.id === request.body.id);
      const product = normalizeProduct({ ...request.body, categoryName: category.name }, duplicate);
      const slugConflict = products.find((item) => item.slug === product.slug && item.id !== product.id);
      if (slugConflict) throw new Error("Another product already uses this URL slug.");
      const index = products.findIndex((item) => item.id === product.id);
      if (index >= 0) products[index] = product;
      else products.push(product);
      products.sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
      await backup(productsFile, "products");
      await writeJsonAtomic(productsFile, products);
      return product;
    });
    response.json({ ok: true, product: saved });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/cms/products/:id", requireAuth, verifyOrigin, async (request, response, next) => {
  try {
    await queueWrite(async () => {
      const products = await readJson(productsFile);
      const product = products.find((item) => item.id === request.params.id);
      if (!product) throw new Error("Product not found.");
      await backup(productsFile, "products");
      await writeJsonAtomic(productsFile, products.filter((item) => item.id !== request.params.id));
    });
    response.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post("/api/cms/products/:id/images", requireAuth, verifyOrigin, upload.single("image"), async (request, response, next) => {
  try {
    if (!request.file) throw new Error("Choose a JPG, PNG or WebP image.");
    const imageRecord = await queueWrite(async () => {
      const products = await readJson(productsFile);
      const product = products.find((item) => item.id === request.params.id);
      if (!product) throw new Error("Save the product before uploading images.");
      const metadata = await sharp(request.file.path).metadata();
      const base = `${slugify(product.slug)}-${Date.now()}`;
      const widths = [480, 800, 1080];
      const paths = {};
      for (const width of widths) {
        const filename = `${base}-${width}.webp`;
        await sharp(request.file.path)
          .rotate()
          .resize({ width, height: width, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 86 })
          .toFile(path.join(uploadRoot, filename));
        paths[width] = `/products/cms/${filename}`;
      }
      const record = {
        sourceFile: request.file.originalname,
        webp480: paths[480],
        webp800: paths[800],
        webpOriginal: paths[1080],
        alt: String(request.body.alt || `${product.name} product image`).trim(),
        width: metadata.width || 1080,
        height: metadata.height || 1080,
        dominantColour: "#e8f5f8",
      };
      const replaceIndex = Number(request.body.replaceIndex);
      if (Number.isInteger(replaceIndex) && replaceIndex >= 0 && replaceIndex < product.images.length) {
        product.images[replaceIndex] = record;
      } else {
        product.images.push(record);
      }
      product.sourceFiles = product.images.map((image) => image.sourceFile);
      await backup(productsFile, "products");
      await writeJsonAtomic(productsFile, products);
      return record;
    });
    await fs.rm(request.file.path, { force: true });
    response.json({ ok: true, image: imageRecord });
  } catch (error) {
    if (request.file) await fs.rm(request.file.path, { force: true }).catch(() => {});
    next(error);
  }
});

app.delete("/api/cms/products/:id/images/:index", requireAuth, verifyOrigin, async (request, response, next) => {
  try {
    await queueWrite(async () => {
      const products = await readJson(productsFile);
      const product = products.find((item) => item.id === request.params.id);
      const index = Number(request.params.index);
      if (!product || !Number.isInteger(index) || !product.images[index]) throw new Error("Image not found.");
      product.images.splice(index, 1);
      product.sourceFiles = product.images.map((image) => image.sourceFile);
      await backup(productsFile, "products");
      await writeJsonAtomic(productsFile, products);
    });
    response.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.get("/api/cms/content", requireAuth, async (_request, response, next) => {
  try {
    response.json(await readJson(contentFile));
  } catch (error) {
    next(error);
  }
});

app.put("/api/cms/content", requireAuth, verifyOrigin, async (request, response, next) => {
  try {
    await queueWrite(async () => {
      await backup(contentFile, "content");
      await writeJsonAtomic(contentFile, request.body);
    });
    response.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post("/api/cms/publish", requireAuth, verifyOrigin, async (_request, response, next) => {
  try {
    const products = await readJson(productsFile);
    const incomplete = products.filter((product) => !product.name || !product.slug || !product.categoryId || !product.images?.length);
    if (incomplete.length) {
      return response.status(400).json({
        error: `Publishing stopped: ${incomplete.length} product(s) have missing required details or no image. Fix: ${incomplete.slice(0, 5).map((item) => item.name || item.id).join(", ")}`,
      });
    }
  if (publishState.status === "building") return response.status(409).json({ error: "A publish is already running." });
  publishState = { status: "building", startedAt: new Date().toISOString(), finishedAt: null, message: "Building website…" };
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const build = spawn(npm, ["run", "build"], { cwd: projectRoot, env: process.env, windowsHide: true });
  let output = "";
  build.stdout.on("data", (chunk) => { output = `${output}${chunk}`.slice(-12000); });
  build.stderr.on("data", (chunk) => { output = `${output}${chunk}`.slice(-12000); });
  build.on("close", (code) => {
    publishState = {
      status: code === 0 ? "published" : "failed",
      startedAt: publishState.startedAt,
      finishedAt: new Date().toISOString(),
      message: code === 0 ? "Website published successfully." : `Build failed (exit ${code}).\n${output.slice(-2500)}`,
    };
  });
  response.json({ ok: true, ...publishState });
  } catch (error) {
    next(error);
  }
});

app.get("/api/cms/publish", requireAuth, (_request, response) => response.json(publishState));

app.get("/ppm-logo.png", (_request, response) => response.sendFile(path.join(projectRoot, "public", "ppm-logo.png")));
app.use("/products", express.static(path.join(projectRoot, "public", "products"), { fallthrough: false }));
app.use("/admin", express.static(path.join(cmsDir, "public"), { index: "index.html", fallthrough: false }));
app.get("/", (_request, response) => response.redirect("/admin/"));

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 400).json({ error: error.message || "CMS request failed" });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`PPM CMS listening on http://127.0.0.1:${port}/admin/`);
});
