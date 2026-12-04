# Embedding QuizByt by class, subject and topic

Every topic page on QuizByt has one free self-marking quiz, and most have a free interactive lesson. Any site can show them, with no key and no account. There are four ways to do it, from easiest to most hands-on.

## 1. WordPress

Install the plugin from [`wordpress/quizbyt`](../wordpress/quizbyt/). Then add the **QuizByt quiz or lesson** block, or paste a shortcode:

```
[quizbyt class="class-5" subject="mathematics" topic="decimals" type="quiz"]
[quizbyt class="class-5" subject="mathematics" topic="decimals" type="lesson"]
[quizbyt quiz="c5_math_decimals_e1"]
```

| Attribute | Values | Default |
|---|---|---|
| `class` | `class-1` to `class-10`, `o-level`, `a-level` | |
| `subject` | `mathematics`, `english`, `science`, `computer-science`, `physics`, `chemistry`, `biology` | |
| `topic` | a topic id from the catalogue, such as `decimals` | |
| `type` | `quiz` or `lesson` | `quiz` |
| `quiz` | one quiz by its id, in place of class, subject and topic | |
| `height` | starting height in pixels; the frame then fits its content | 640 for a quiz, 900 for a lesson |
| `max_width` | for example `720px` or `100%` | 720px for a quiz, 880px for a lesson |
| `title` | the iframe's accessible title | made from the topic |

**Settings > QuizByt** has pickers that write the shortcode for you, with a preview.

## 2. One script tag, for any site

This works on Wix (with an HTML embed box), Squarespace, Blogger, Google Sites (with Embed code), and any hand-built school site.

```html
<div class="quizbyt-embed" data-class="class-5" data-subject="mathematics"
     data-topic="decimals" data-type="quiz"></div>
<script src="https://app.quizbyt.com/embed.js" async></script>
```

You can put as many boxes on a page as you like; load the script once. It reads these attributes:

| Attribute | Meaning |
|---|---|
| `data-class`, `data-subject`, `data-topic` | which topic to show |
| `data-type` | `quiz` (default) or `lesson` |
| `data-quiz` | one quiz by its id, in place of the three above |
| `data-height` | starting height in pixels |
| `data-max-width` | for example `720px` |
| `data-title` | the iframe's accessible title |

If your page adds boxes after it has loaded, call `QuizByt.render()`.

The script's source is in [`embed/quizbyt-embed.js`](../embed/quizbyt-embed.js).

## 3. A plain iframe

Use this where scripts aren't allowed:

```html
<iframe src="https://app.quizbyt.com/embed/topic/class-5/mathematics/decimals/quiz"
        title="QuizByt quiz: decimals" width="100%" height="640" loading="lazy"
        style="border:0;max-width:720px;border-radius:16px"></iframe>
<p>Quiz by <a href="https://app.quizbyt.com/class-5/mathematics/decimals">QuizByt</a></p>
```

The address has the form:

```
https://app.quizbyt.com/embed/topic/{class}/{subject}/{topic}/{quiz|lesson}
```

It redirects to the topic's current free quiz or lesson, so the address in your post keeps working when we improve the topic. If there is nothing for that topic, it answers `404` with a short note inside the frame.

### Fitting the height

The quiz and lesson players send their height to the page they are on. Add this once and each frame fits its content:

```html
<script>
addEventListener("message", function (e) {
  if (e.data && e.data.quizbytHeight) {
    document.querySelectorAll('iframe[src*="/embed/"]').forEach(function (f) {
      if (f.contentWindow === e.source) f.style.height = e.data.quizbytHeight + "px";
    });
  }
});
</script>
```

On a wide screen, a long senior lesson keeps its pinned picture column. The frame stays 860 px tall and the lesson scrolls inside it.

## 4. Build your own picker

`GET https://app.quizbyt.com/embed/catalog.json` lists every class, subject and topic that has something to embed. It needs no key, is open to any site (CORS `*`) and changes slowly, so cache it for an hour or more.

```json
{
  "version": 1,
  "embed_url": "https://app.quizbyt.com/embed/topic/{class}/{subject}/{topic}/{type}",
  "script_url": "https://app.quizbyt.com/embed.js",
  "classes": [
    {
      "id": "class-5", "name": "Class 5",
      "subjects": [
        {
          "id": "mathematics", "name": "Mathematics",
          "topics": [
            { "id": "decimals", "name": "Decimals", "quiz": true, "lesson": true,
              "page_url": "https://app.quizbyt.com/class-5/mathematics/decimals" }
          ]
        }
      ]
    }
  ]
}
```

`quiz` and `lesson` say what that topic can embed. Fill `embed_url` with the ids and the type.

## What the embed does and doesn't do

- **It does:** mark each answer on the spot and explain it, end a quiz with a score, run a lesson's activities and worked examples, and open every link in a new tab.
- **It doesn't:** set cookies, ask anyone to sign in, track visitors or show adverts.
- **Credit:** keep the "Quiz by QuizByt" or "Lesson by QuizByt" line, linked. The script, the plugin and the players add it for you.

## More than the free set

A teacher or school account on QuizByt can embed every quiz, including the school's own quizzes, from [app.quizbyt.com/embed](https://app.quizbyt.com/embed). To read the questions as JSON for your own app, use the [API](api.md).
