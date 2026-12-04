---
name: teach-a-topic
description: Use when a teacher, parent, homeschooler or student wants help with a school topic using QuizByt material, for example "plan a week on fractions for Class 4", "make a revision sheet on cells for O Level biology", "quiz me on photosynthesis", "what should my Class 2 child practise in maths", or "build a homework page with a lesson and a quiz".
---

# Teach a topic with QuizByt

QuizByt topic pages have notes, key facts, multiple-choice questions with answers and explanations, and links to the lesson, quizzes and a printable worksheet, for Class 1 to 10, IGCSE, O Level and A Level.

## Steps

1. Find the topic with `search_topics` (pass `class` when known). Use `list_classes` when the user is unsure what is covered.
2. Read it with `get_topic`. Build on that content rather than writing facts from memory, and link the topic page when you quote it.
3. Shape the output to the request:
   - **Lesson or week plan:** short daily steps (learn, practise, check), each pointing to the QuizByt lesson, a quiz or the worksheet on the topic page.
   - **Revision sheet:** the key facts and the most useful MCQs in your own words, with the topic link.
   - **Quiz me:** ask the page's MCQs one at a time, wait for the answer, then explain, as the page does. Do not show the answers in advance.
   - **A page for students:** call `get_embed_code` and hand over the lesson and quiz snippets, following the embed-a-quiz-or-lesson skill.
4. Match the age: short sentences and everyday examples for the younger classes; exam wording for O Level and A Level.

## Rules

- QuizByt content is for teaching and learning. Do not copy whole topic pages into another product; link to them.
- If a question or answer on QuizByt looks wrong, say so and suggest reporting it to info@quizbyt.com with the page address.
