---
name: build-with-the-api
description: Use when a developer wants to use QuizByt quizzes inside their own app, LMS, website backend or mobile app through the QuizByt API, for example "fetch QuizByt quizzes in Python", "show QuizByt questions in my React app", "integrate the QuizByt API", or when code calls app.quizbyt.com/api.
---

# Build with the QuizByt API

The API returns QuizByt's self-marking quizzes as JSON. Full reference: https://github.com/drupalmind/quizbyt-embed/blob/main/docs/api.md (live: https://app.quizbyt.com/developer/docs). If the user only wants quizzes or lessons shown on a web page, the embed needs no key: use the embed-a-quiz-or-lesson skill instead.

## The essentials

- **Base address:** `https://app.quizbyt.com/api/v1` on the prod and prestige plans, `https://app.quizbyt.com/api/v1/beta` on the free beta plan. Keys come from https://app.quizbyt.com/developer/register.
- **Auth:** an `Authorization: Bearer <key>` header (or `X-Api-Key`). The developer gets the key from their QuizByt dashboard and stores it in their own app's secret settings. In code and examples, use the placeholder `YOUR_API_KEY`.
- **Domain binding:** a key works only for the site it was registered for and its subdomains. Server-side calls must send `Referer: https://<their site>/`, or come from the server the site resolves to. Otherwise: `403 wrong_domain`.
- **Endpoints:** `GET /me`, `GET /classes`, `GET /subjects`, `GET /quizzes` (filters `class`, `subject`, `topic`, `level`, `q`, `page`, `per_page` up to 50), `GET /quizzes/{id}` (questions, options, `answer`, `explanation`, `attribution`, `quota`), `GET /quizzes/next?class=&subject=` (one quiz this key has not had).
- **Quotas:** new quizzes per class and subject are limited by plan (beta 3 ever, prod 20 a month, prestige 50 a month). A quiz already fetched is free to fetch again, so cache by id. Lists never count.
- **Rate limits:** 60 a minute, 2,000 a day. Errors are JSON with `error` and `message`: `401 unauthorized`, `403 wrong_domain`, `400 bad_request`, `404 not_found`, `404 library_done`, `429 rate_limited`, `429 quota_month`, `429 quota_beta`.
- **The ready-made player:** every quiz has an `embed_url` for an iframe or a web view; no key goes to the browser.

## When writing code

1. Call the API from the server. Never ask for, read, look up or print the developer's real key, and never write a real key into a file. Write code that takes the key from the app's configuration at run time, with `YOUR_API_KEY` as the placeholder. Keys never go in front-end code, a mobile binary or a public repository; if the user's code puts one there, move it server-side and say why.
2. Cache quizzes by id and the class and subject lists for at least an hour.
3. Handle `429` by showing a friendly message, not retrying in a loop; for `quota_*`, surface `resets_on` or the upgrade link.
4. Show `attribution.text` linked to `attribution.url` wherever questions are rendered. This is a condition of use.
5. Use the samples in the docs for the user's language (cURL, JavaScript, TypeScript, Python, PHP, Go, Java, Ruby, C#) as a starting point rather than inventing field names.
