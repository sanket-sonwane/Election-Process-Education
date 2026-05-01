const http = require("http");

function makeRequest() {
  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname: "localhost",
        port: 3001,
        path: "/api/auth/login",
        method: "POST",
        headers: { "Content-Type": "application/json" },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve({ status: res.statusCode, data }));
      }
    );
    req.write(JSON.stringify({ email: "test@demo.com", password: "password123" }));
    req.end();
  });
}

async function run() {
  console.log("Sending 25 requests to /api/auth/login...");
  let count429 = 0;
  for (let i = 0; i < 25; i++) {
    const res = await makeRequest();
    if (res.status === 429) count429++;
  }
  console.log(`Received 429 Too Many Requests: ${count429} times`);
  if (count429 === 5) { // 25 requests - max 20 = 5 expected 429s
    console.log("SUCCESS: Rate limiting is working correctly.");
  } else {
    console.log("FAILED: Rate limiting did not trigger as expected.");
  }
}

run();
