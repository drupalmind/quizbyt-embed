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
