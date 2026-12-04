# QuizByt API v1

Read QuizByt's self-marking quizzes as JSON, or drop in the ready-made player. One key, one header, plain `GET` requests.

- **Base address:** `https://app.quizbyt.com/api/v1` (prod and prestige plans) or `https://app.quizbyt.com/api/v1/beta` (the free beta plan)
- **Get a key:** [https://app.quizbyt.com/developer/register](https://app.quizbyt.com/developer/register)
- **Live docs:** [https://app.quizbyt.com/developer/docs](https://app.quizbyt.com/developer/docs)

> Only want a quiz or a lesson on your site? You don't need a key. See [Embedding by topic](embed.md) or the [WordPress plugin](../wordpress/quizbyt/).

## Contents

1. [Authentication](#authentication)
2. [Your key works only for your site](#your-key-works-only-for-your-site)
3. [Plans and quotas](#plans-and-quotas)
4. [Endpoints](#endpoints)
5. [Code samples in nine languages](#code-samples)
6. [Limits and errors](#limits-and-errors)
7. [The two rules](#the-two-rules)

## Authentication

Every request carries your key in a header. Keys start with `qb_live_`. You get one when you register, and you reveal it on the dashboard with a code sent to your email.

```bash
curl -H "Authorization: Bearer qb_live_YOUR_KEY" \
     -H "Referer: https://yoursite.example/" \
     https://app.quizbyt.com/api/v1/me
```

`X-Api-Key: qb_live_...` works too. Send the key in a header only, never in the address, because addresses end up in logs, browser histories and referers.

## Your key works only for your site

Each key is bound to the site address you gave at registration, together with all its subdomains. A request is accepted when either of these is true:

- It has an `Origin` or `Referer` header naming that host or one of its subdomains. A browser adds these by itself. From your server, add one line: `Referer: https://yoursite.example/`.
- It comes from the server your site resolves to. That means the client address is one of the host's A or AAAA records, or its reverse DNS name ends in the host.

Any other request gets `403 wrong_domain`, which names the bound domain. `GET /me` shows the bound domain and how the current request was seen. You can't change the binding from the dashboard. If your site moves, write to info@quizbyt.com.

## Plans and quotas

Every plan sees the same library and gets the same JSON. What differs is how many **new** quizzes you may take for each class and subject. A quiz you've already fetched is free to fetch again, so cache by id: the counter only moves when you ask for something new.

| Plan | Price | New quizzes per class and subject | Base address |
|---|---|---|---|
| Beta | Free | 3, ever | `/api/v1/beta` |
| Prod | USD 99 a year | 20 a month, resets on the 1st | `/api/v1` |
| Prestige | USD 199 a year | 50 a month, plus hands-on help | `/api/v1` |

If a beta key calls `/api/v1/`, it gets a `307` redirect to the beta address. A school gets Prod free once it has 100 registered students, and Prestige free at 500.

## Endpoints

| Method and path | What it returns |
|---|---|
| `GET /me` | Your app, plan, bound domain, limits, usage and quota |
| `GET /classes` | Every class, with its subjects and quiz counts |
| `GET /subjects` | Every subject |
| `GET /quizzes` | A filtered, paged list of quizzes |
| `GET /quizzes/{id}` | One quiz, with its questions, answers and explanations |
| `GET /quizzes/next` | A quiz from a class and subject that this key has never fetched |

### `GET /quizzes`

Filters:
- `class`: `class-1` to `class-10`, `o-level` or `a-level`
- `subject`: `mathematics`, `english`, `science`, ...
- `topic`: a slug such as `decimals`
- `level`: `easy`, `medium`, `hard` or `skilled`
- `q`: a word in the title or topic
- `page` and `per_page` (up to 50)

```bash
curl -H "Authorization: Bearer $QUIZBYT_KEY" -H "Referer: https://yoursite.example/" \
  "https://app.quizbyt.com/api/v1/quizzes?class=class-5&subject=mathematics&per_page=2"
```

```json
{
  "quizzes": [
    {
      "id": "c5_math_decimals_e1",
      "title": "Decimals: Easy 1",
      "topic": "Decimals",
      "class": {"id": "class-5", "name": "Class 5"},
      "subject": {"id": "mathematics", "name": "Mathematics"},
      "level": "easy",
      "questions": 5,
      "url": "https://app.quizbyt.com/api/v1/quizzes/c5_math_decimals_e1",
      "embed_url": "https://app.quizbyt.com/embed/quiz/c5_math_decimals_e1",
      "page_url": "https://app.quizbyt.com/class-5/mathematics/decimals"
    }
  ],
  "page": 1, "per_page": 2, "total": 48, "pages": 24
}
```

Lists, classes and subjects never count against your quota.

### `GET /quizzes/{id}`

```json
{
  "id": "c5_math_decimals_e1",
  "title": "Decimals: Easy 1",
  "questions": [
    {
      "number": 1,
      "text": "What is 0.5 as a fraction?",
      "options": [
        {"id": "a", "text": "1/2"}, {"id": "b", "text": "1/4"},
        {"id": "c", "text": "1/5"}, {"id": "d", "text": "1/10"}
      ],
      "answer": "a",
      "explanation": "0.5 means five tenths, and five tenths simplifies to one half."
    }
  ],
  "attribution": {"text": "Quiz by QuizByt", "url": "https://app.quizbyt.com/class-5/mathematics/decimals"},
  "quota": {"class": "Class 5", "subject": "Mathematics", "used": 4, "limit": 20, "left": 16, "counted": true}
}
```

You get multiple-choice questions only, and `questions` counts what you get. `quota.counted` is `false` when you had already fetched the quiz. If you render the questions yourself, show `attribution.text` linked to `attribution.url` near the quiz.

### `GET /quizzes/next?class=class-5&subject=mathematics`

This returns one quiz from that class and subject that this key has never fetched, in the same shape as above. It never repeats. When your counter for that class and subject is full, it answers `429`. When you have been through the whole class and subject, it answers `404 library_done`.

### The ready-made player

Every quiz has an `embed_url`: a page that plays the quiz with no account and no cookie. It marks each answer on the spot, explains it, and ends with the score. Put it in an iframe; the address carries its own key where one is needed. See [embed.md](embed.md#fitting-the-height) for fitting the height.

<a id="code-samples"></a>
## Code samples

The same two calls in each language: list quizzes, then fetch one. The key comes from the `QUIZBYT_KEY` environment variable, never from the code.

### PHP

[`examples/api/quizzes.php`](../examples/api/quizzes.php)

```php
<?php
// Composer: no library needed, plain curl.
$key = getenv('QUIZBYT_KEY');          // never in the code
$base = 'https://app.quizbyt.com/api/v1';                 // or /api/v1/beta on the beta plan

function quizbyt(string $path, string $key, string $base): array {
  $ch = curl_init($base . $path);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Accept: application/json', 'Referer: https://yoursite.example/'],  // the site your key is bound to
  ]);
  $body = curl_exec($ch);
  $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  curl_close($ch);
  $data = json_decode($body, true);
  if ($status !== 200) {
    throw new RuntimeException($data['error'] . ': ' . $data['message']);
  }
  return $data;
}

$list = quizbyt('/quizzes?class=class-5&subject=mathematics&per_page=5', $key, $base);
foreach ($list['quizzes'] as $q) {
  echo $q['title'], ' (', $q['questions'], " questions)\n";
}
$quiz = quizbyt('/quizzes/' . $list['quizzes'][0]['id'], $key, $base);
foreach ($quiz['questions'] as $qq) {
  echo $qq['number'], '. ', $qq['text'], ' -> ', $qq['answer'], "\n";
}
```

### Go

[`examples/api/quizzes.go`](../examples/api/quizzes.go)

```go
package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
)

type Quiz struct {
	ID        string `json:"id"`
	Title     string `json:"title"`
	Questions int    `json:"questions"`
}

func get(path string, out any) error {
	req, _ := http.NewRequest("GET", "https://app.quizbyt.com/api/v1"+path, nil)
	req.Header.Set("Authorization", "Bearer "+os.Getenv("QUIZBYT_KEY"))
	req.Header.Set("Referer", "https://yoursite.example/") // the site your key is bound to
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		var e struct{ Error, Message string }
		json.NewDecoder(res.Body).Decode(&e)
		return fmt.Errorf("%s: %s", e.Error, e.Message)
	}
	return json.NewDecoder(res.Body).Decode(out)
}

func main() {
	var list struct{ Quizzes []Quiz }
	if err := get("/quizzes?class=class-5&subject=mathematics&per_page=5", &list); err != nil {
		panic(err)
	}
	for _, q := range list.Quizzes {
		fmt.Printf("%s (%d questions)\n", q.Title, q.Questions)
	}
}
```

### JavaScript (Node 18+)

[`examples/api/quizzes.mjs`](../examples/api/quizzes.mjs)

```js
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
```

### TypeScript

[`examples/api/quizzes.ts`](../examples/api/quizzes.ts)

```ts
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
```

### Java

[`examples/api/QuizbytExample.java`](../examples/api/QuizbytExample.java)

```java
import java.net.URI;
import java.net.http.*;

public class QuizByt {
  static final String BASE = "https://app.quizbyt.com/api/v1";   // or /api/v1/beta
  static final String KEY = System.getenv("QUIZBYT_KEY");

  static String get(String path) throws Exception {
    HttpClient client = HttpClient.newHttpClient();
    HttpRequest req = HttpRequest.newBuilder(URI.create(BASE + path))
        .header("Authorization", "Bearer " + KEY)
        .header("Accept", "application/json")
        .header("Referer", "https://yoursite.example/")   // the site your key is bound to
        .GET().build();
    HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
    if (res.statusCode() != 200) {
      throw new RuntimeException("QuizByt " + res.statusCode() + ": " + res.body());
    }
    return res.body();   // parse with Jackson or Gson
  }

  public static void main(String[] args) throws Exception {
    System.out.println(get("/quizzes?class=class-5&subject=mathematics&per_page=5"));
    System.out.println(get("/quizzes/c5_math_decimals_e1"));
  }
}
```

### Python

[`examples/api/quizzes.py`](../examples/api/quizzes.py)

```python
# Python 3.8+, standard library only. Keep the key on the server.
import json, os, urllib.request

BASE = "https://app.quizbyt.com/api/v1"          # or /api/v1/beta on the beta plan
KEY = os.environ["QUIZBYT_KEY"]

def quizbyt(path):
    req = urllib.request.Request(BASE + path, headers={
        "Authorization": "Bearer " + KEY,
        "Accept": "application/json",
        "Referer": "https://yoursite.example/",  # the site your key is bound to
    })
    try:
        with urllib.request.urlopen(req) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        err = json.load(e)
        raise RuntimeError(f"{err['error']}: {err['message']}")

lst = quizbyt("/quizzes?class=class-5&subject=mathematics&per_page=5")
for q in lst["quizzes"]:
    print(q["title"], f"({q['questions']} questions)")

quiz = quizbyt("/quizzes/" + lst["quizzes"][0]["id"])
for q in quiz["questions"]:
    print(q["number"], q["text"], "->", q["answer"])
```

### Ruby

[`examples/api/quizzes.rb`](../examples/api/quizzes.rb)

```ruby
# Ruby 3, standard library only. Keep the key on the server.
require "net/http"
require "json"

BASE = "https://app.quizbyt.com/api/v1"          # or /api/v1/beta on the beta plan
KEY = ENV.fetch("QUIZBYT_KEY")

def quizbyt(path)
  uri = URI(BASE + path)
  req = Net::HTTP::Get.new(uri)
  req["Authorization"] = "Bearer #{KEY}"
  req["Referer"] = "https://yoursite.example/"   # the site your key is bound to
  res = Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(req) }
  data = JSON.parse(res.body)
  raise "#{data['error']}: #{data['message']}" unless res.is_a?(Net::HTTPSuccess)
  data
end

list = quizbyt("/quizzes?class=class-5&subject=mathematics&per_page=5")
list["quizzes"].each { |q| puts "#{q['title']} (#{q['questions']} questions)" }

quiz = quizbyt("/quizzes/#{list['quizzes'][0]['id']}")
quiz["questions"].each { |q| puts "#{q['number']}. #{q['text']} -> #{q['answer']}" }
```

### C#

[`examples/api/Program.cs`](../examples/api/Program.cs)

```csharp
// .NET 6+, no packages needed. Keep the key on the server.
using System.Net.Http.Headers;
using System.Text.Json;

var baseUrl = "https://app.quizbyt.com/api/v1";   // or /api/v1/beta on the beta plan
var http = new HttpClient();
http.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", Environment.GetEnvironmentVariable("QUIZBYT_KEY"));
http.DefaultRequestHeaders.Referrer = new Uri("https://yoursite.example/"); // the site your key is bound to

async Task<JsonElement> Quizbyt(string path)
{
    var res = await http.GetAsync(baseUrl + path);
    var data = JsonDocument.Parse(await res.Content.ReadAsStringAsync()).RootElement;
    if (!res.IsSuccessStatusCode)
        throw new Exception($"{data.GetProperty("error")}: {data.GetProperty("message")}");
    return data;
}

var list = await Quizbyt("/quizzes?class=class-5&subject=mathematics&per_page=5");
foreach (var q in list.GetProperty("quizzes").EnumerateArray())
    Console.WriteLine($"{q.GetProperty("title")} ({q.GetProperty("questions")} questions)");

var id = list.GetProperty("quizzes")[0].GetProperty("id").GetString();
var quiz = await Quizbyt($"/quizzes/{id}");
foreach (var q in quiz.GetProperty("questions").EnumerateArray())
    Console.WriteLine($"{q.GetProperty("number")}. {q.GetProperty("text")} -> {q.GetProperty("answer")}");
```

### cURL

[`examples/api/quizzes.sh`](../examples/api/quizzes.sh)

```bash
# Any shell. jq is optional, for reading the JSON.
export QUIZBYT_KEY=qb_live_YOUR_KEY
BASE=https://app.quizbyt.com/api/v1               # or /api/v1/beta on the beta plan

curl -s -H "Authorization: Bearer $QUIZBYT_KEY" \
     -H "Referer: https://yoursite.example/" \
     "$BASE/quizzes?class=class-5&subject=mathematics&per_page=5" \
  | jq -r '.quizzes[] | "\(.id)  \(.title) (\(.questions) questions)"'

curl -s -H "Authorization: Bearer $QUIZBYT_KEY" \
     -H "Referer: https://yoursite.example/" \
     "$BASE/quizzes/c5_math_decimals_e1" \
  | jq -r '.questions[] | "\(.number). \(.text) -> \(.answer)"'
```

## Limits and errors

- **60 requests a minute and 2,000 a day** per key. Over the limit you get `429 rate_limited`.
- Errors are JSON with `error` and `message`:

| Status | `error` | Meaning |
|---|---|---|
| 400 | `bad_request` | A filter or parameter is wrong |
| 401 | `unauthorized` | The key is missing or not valid |
| 403 | `wrong_domain` | The key is bound to another site |
| 404 | `not_found` | No such quiz |
| 404 | `library_done` | `/quizzes/next` has nothing new left for that class and subject |
| 429 | `rate_limited` | Too many requests |
| 429 | `quota_month` | Prod or prestige: this class and subject is used up until `resets_on` |
| 429 | `quota_beta` | Beta: this class and subject is used up. A paid plan opens more |

The quota errors also carry `used`, `limit`, `plans_url` and `contact`.

CORS is open, but the key belongs on your server. Call the API from your backend, then send the questions or the `embed_url` to your pages.

## The two rules

1. **Credit stays.** Show "Quiz by QuizByt", linked, wherever a quiz appears.
2. **Keys stay on your server.** Never put one in a web page, an app binary or a public repository.

Don't scrape the library into another product. A key that breaks the rules is revoked.

Support: info@quizbyt.com. Include your app name and the request that misbehaved: the address, the time and the response.
