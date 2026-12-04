// One-time setup: checks Node.js, installs npm packages, and creates .env.
// Run with: npm run setup

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const envPath = path.join(root, ".env");
const examplePath = path.join(root, ".env.example");

// 1. Check Node.js version (18 or newer is required).
const major = Number(process.versions.node.split(".")[0]);
if (major < 18) {
  console.error(`Node.js 18 or newer is required. You have ${process.versions.node}.`);
  console.error("Download the latest LTS version from https://nodejs.org");
  process.exit(1);
}
console.log(`Node.js ${process.versions.node} detected.`);

// 2. Install npm packages (express, dotenv).
console.log("Installing npm packages...");
try {
  execSync("npm install", { cwd: root, stdio: "inherit" });
} catch (err) {
  console.error("npm install failed. Check your internet connection and try again.");
  process.exit(1);
}

// 3. Create .env from .env.example if it does not exist yet.
if (fs.existsSync(envPath)) {
  console.log(".env already exists. Leaving it unchanged.");
} else {
  let content = fs.readFileSync(examplePath, "utf8");
  const crypto = require("crypto");
  content = content.replace(
    /^SESSION_SECRET=.*$/m,
    "SESSION_SECRET=" + crypto.randomBytes(32).toString("hex")
  );
  fs.writeFileSync(envPath, content);
  console.log("Created .env. Open it and set your ADMIN_ID and ADMIN_PASSWORD.");
}

console.log("\nSetup complete. Next steps:");
console.log("  1. Edit .env and set ADMIN_ID and ADMIN_PASSWORD");
console.log("  2. Run: npm start");
console.log("  3. Open http://localhost:3000");