// One-time setup helper: checks Node.js version and installs npm packages.
// Run with: npm run setup

const { execSync } = require("child_process");
const path = require("path");

const root = path.join(__dirname, "..");

const major = Number(process.versions.node.split(".")[0]);
if (major < 18) {
  console.error(`Node.js 18 or newer is required. You have ${process.versions.node}.`);
  console.error("Download the latest LTS version from https://nodejs.org");
  process.exit(1);
}
console.log(`Node.js ${process.versions.node} detected.`);

console.log("Installing npm packages...");
try {
  execSync("npm install", { cwd: root, stdio: "inherit" });
} catch (err) {
  console.error("npm install failed. Check your internet connection and try again.");
  process.exit(1);
}

console.log("\nSetup complete. Next steps:");
console.log("  1. Run: npm start");
console.log("  2. Open http://localhost:3000");