"use strict";

process.env.NODE_ENV = "test";
process.env.PORT = "0";
process.env.DATABASE_URL = "postgresql://ci:ci@127.0.0.1:5432/noir_bijoux_test?schema=public";

const { createApp } = require("../dist/app.js");

async function main() {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const checks = [];

  try {
    const paths = [
      { method: "POST", path: "/api/auth/login", expected: 404 },
      { method: "POST", path: "/api/auth/register", expected: 404 },
      { method: "GET", path: "/api/profile", expected: 404 },
      { method: "GET", path: "/api/favorites", expected: 404 },
      { method: "GET", path: "/api/admin/orders", expected: 404 },
      { method: "GET", path: "/api/orders/my", expected: 404 },
      { method: "GET", path: "/api/builds/my", expected: 404 },
      { method: "GET", path: "/api/auth/me", expected: 401 },
      { method: "GET", path: "/api/orders/mine", expected: 401 },
    ];

    for (const { method, path, expected } of paths) {
      const response = await fetch(`${base}${path}`, { method });
      const passed = response.status === expected;
      checks.push(passed);
      const expectation = expected === 401 ? "защищён авторизацией" : "отсутствует в API";
      console.log(`  ${passed ? "✔" : "✘"} ${method} ${path} ${expectation} (HTTP ${response.status})`);
    }
  } finally {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }

  const failures = checks.filter((passed) => !passed).length;
  console.log(`\n──────── ИТОГ ────────\nуспешно: ${checks.length - failures} | ошибок: ${failures}`);
  if (failures) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
