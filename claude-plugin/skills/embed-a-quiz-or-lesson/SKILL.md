---
name: embed-a-quiz-or-lesson
description: Use when someone wants a quiz, a lesson or practice questions on their own website, school site, class blog, WordPress, Wix, Squarespace, Blogger or Google Sites page, for example "add a fractions quiz to my class blog", "put a photosynthesis lesson on our school site", "embed a Class 3 maths quiz", or "give my students something interactive on this page". Finds the right QuizByt topic and returns ready-to-paste embed code.
---

# Put a QuizByt quiz or lesson on a website

QuizByt has a free self-marking quiz for every topic and a free interactive lesson for most topics, for Class 1 to 10, IGCSE, O Level and A Level, in Mathematics, Science, English, Computer Science, Physics, Chemistry and Biology. Anyone may embed them: readers need no account, the embed sets no cookies, and no API key is involved.

## Steps

1. **Find the topic.** Call `search_topics` with the subject words, and pass `class` when the user named one ("Class 5", "O Level", "A Level"). If several topics fit, show the top three with their class and subject and ask which one, unless one is clearly right.
2. **Get the code.** Call `get_embed_code` with the topic address. Pass `type` as `quiz` or `lesson` when the user asked for one; otherwise leave it out to get both. If the topic has no lesson, say so and offer the quiz.
3. **Match their platform.** Give only the snippet for where they publish:
   - **WordPress with the QuizByt plugin:** the shortcode, or tell them to add the "QuizByt quiz or lesson" block and pick the same class, subject and topic. Plugin: https://github.com/drupalmind/quizbyt-embed
   - **WordPress without the plugin:** the script snippet in a "Custom HTML" block.
   - **Wix:** Add > Embed code > Embed HTML, then paste the script snippet.
   - **Squarespace:** a Code block.
   - **Google Sites:** Insert > Embed > Embed code.
   - **Blogger:** switch the post to HTML view and paste.
   - **A site where scripts are not allowed:** the plain iframe.
   - **Unknown:** give the script snippet; it works almost everywhere.
4. **Working in a code repository?** If the user's own site is open in this session, put the snippet into the right page or template yourself, load `embed.js` only once per page, and show the diff. Do not invent class, subject or topic ids; use the ones `get_embed_code` returned.
5. **Offer the preview address** so they can see it before publishing.

## Rules

- Keep the credit line ("Quiz by QuizByt" or "Lesson by QuizByt", linked). The script and the plugin add it; with the plain iframe, keep the `<p>` that comes with it.
- Never put a QuizByt API key in a web page. Embeds need none.
- More quizzes per topic, or a school's own quizzes, need a free teacher or school account at https://app.quizbyt.com/embed.
