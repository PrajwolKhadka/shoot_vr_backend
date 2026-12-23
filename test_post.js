// Sends one fake score, so you can check the server without the headset.
// Run it in a second Terminal window: node test_post.js
// Optional: node test_post.js http://192.168.1.25:4000/api/sessions

const url = process.argv[2] || "http://localhost:4000/api/sessions";

async function main() {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playerName: "TESTER", score: 3 }),
  });
  console.log(res.status, await res.text());
}

main();
