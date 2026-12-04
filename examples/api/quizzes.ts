type Quiz = { id: string; title: string; topic: string; questions: number; embed_url: string };
type Question = { number: number; text: string; options: { id: string; text: string }[]; answer: string; explanation: string | null };
type QuizDetail = Quiz & { questions: Question[]; attribution: { text: string; url: string } };

const BASE = 'https://app.quizbyt.com/api/v1';
const KEY = process.env.QUIZBYT_KEY!;

async function quizbyt<T>(path: string): Promise<T> {
  const res = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}`, Referer: 'https://yoursite.example/' } /* the site your key is bound to */ });
  const data = await res.json();
  if (!res.ok) throw new Error(`${data.error}: ${data.message}`);
  return data as T;
}

const list = await quizbyt<{ quizzes: Quiz[]; total: number }>('/quizzes?subject=science&level=easy');
const quiz = await quizbyt<QuizDetail>(`/quizzes/${list.quizzes[0].id}`);
console.log(quiz.title, quiz.questions.length, 'questions');
