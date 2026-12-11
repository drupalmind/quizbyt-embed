---
name: build-with-the-api
description: Use when a developer wants to use QuizByt quizzes inside their own app, LMS, website backend or mobile app through the QuizByt API, for example "fetch QuizByt quizzes in Python", "show QuizByt questions in my React app", "integrate the QuizByt API", or when code calls the QuizByt API.
---

# Build with the QuizByt API

The API returns QuizByt's self-marking quizzes as JSON. The full reference is the API page in the plugin's repository and the developer docs on the QuizByt site. If the user only wants quizzes or lessons shown on a web page, the embed needs no sign-up: use the embed-a-quiz-or-lesson skill instead.

## The essentials

- **Base address:** the path `/api/v1` on the prod and prestige plans and `/api/v1/beta` on the free beta plan, on the same host as the topic addresses that `search_topics` returns. Developers register on the developer page of the QuizByt site.
- **Access:** each developer registers their site and is given access on their QuizByt dashboard. How to send it with a request is in the API reference; follow it exactly.
- **Domain binding:** access works only for the site the developer registered and its subdomains; server-side calls name that site in a `Referer` header. Otherwise: `403 wrong_domain`.
- **Endpoints:** `GET /me`, `GET /classes`, `GET /subjects`, `GET /quizzes` (filters `class`, `subject`, `topic`, `level`, `q`, `page`, `per_page` up to 50), `GET /quizzes/{id}` (questions, options, `answer`, `explanation`, `attribution`, `quota`), `GET /quizzes/next?class=&subject=` (one quiz this developer has not had yet).
- **Quotas:** new quizzes per class and subject are limited by plan (beta 3 ever, prod 20 a month, prestige 50 a month). A quiz already fetched is free to fetch again, so cache by id. Lists never count.
- **Rate limits:** 60 a minute, 2,000 a day. Errors are JSON with `error` and `message`: `401 unauthorized`, `403 wrong_domain`, `400 bad_request`, `404 not_found`, `404 library_done`, `429 rate_limited`, `429 quota_month`, `429 quota_beta`.
- **The ready-made player:** every quiz has an `embed_url` field for an iframe or a web view, safe to put in a page.

## When writing code

1. Call the API from the developer's own server, never from front-end code or a mobile app. Do not handle the developer's access details yourself: leave a clearly marked placeholder in the code and tell them to fill it in from their dashboard.
2. Cache quizzes by id and the class and subject lists for at least an hour.
3. Handle `429` by showing a friendly message, not retrying in a loop; for `quota_*`, surface `resets_on` or the upgrade link.
4. Show the text in the `attribution` field, linked to the address in that field, wherever questions are rendered. This is a condition of use.
5. Use the samples in the docs for the user's language (shell, JavaScript, TypeScript, Python, PHP, Go, Java, Ruby, C#) as a starting point rather than inventing field names.
