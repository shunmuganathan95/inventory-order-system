const path = require("path");
const { spawnSync } = require("child_process");

module.exports = async function globalSetup() {
  const result = spawnSync(
    "npx",
    ["tsx", path.join("src", "db", "prepareTestDatabase.ts")],
    {
      cwd: path.join(__dirname, ".."),
      stdio: "inherit",
      shell: true,
      env: process.env,
    },
  );

  if (result.status !== 0) {
    throw new Error("Test database preparation failed");
  }
};
