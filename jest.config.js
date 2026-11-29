const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

module.exports = createJestConfig({
  testEnvironment: "node",
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
  testMatch: ["<rootDir>/__tests__/**/*.test.js"],
  collectCoverageFrom: ["src/lib/**/*.js", "!src/lib/sesionServidor.js", "!src/lib/db.js"],
});
