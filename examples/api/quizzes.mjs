// Node 18+ (fetch is built in). Keep the key on the server.
const BASE = 'https://app.quizbyt.com/api/v1';   // or /api/v1/beta on the beta plan
const KEY = process.env.QUIZBYT_KEY;

async function quizbyt(path) {
  const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}`, Referer: 'https://yoursite.example/' } /* the site your key is bound to */ });
  const data = await res.json();
  if (!res.ok) throw new Error(`${data.error}: ${data.message}`);
  return data;
}

const list = await quizbyt('/quizzes?class=class-5&subject=mathematics&per_page=5');
for (const q of list.quizzes) console.log(q.title, `(${q.questions} questions)`);

const quiz = await quizbyt(`/quizzes/${list.quizzes[0].id}`);
for (const q of quiz.questions) console.log(q.number, q.text, '->', q.answer);
// In the browser, show quiz.embed_url in an <iframe> instead of calling the API.
