---
name: teach-a-topic
description: Use when a teacher, tutor, school staff member or parent wants to prepare teaching material on a school topic from QuizByt, for example "plan a week on fractions for my Class 4 group", "make a revision sheet on cells for my O Level biology class", "write a 10-question practice quiz on photosynthesis with an answer key", "what should my Class 2 child practise in maths", or "build a homework page with a lesson and a quiz".
---

# Prepare teaching material with QuizByt

This skill helps adults who teach: teachers, tutors, school staff and parents. They prepare material that they then use with their own pupils. Claude works with the adult and does not talk to the pupils.

QuizByt topic pages have notes, key facts, multiple-choice questions with answers and explanations, and links to the lesson, quizzes and a printable worksheet, for Class 1 to 10, IGCSE, O Level and A Level.

## Steps

1. Find the topic with `search_topics` (pass `class` when known). Use `list_classes` when the user is unsure what is covered.
2. Read it with `get_topic`. Build on that content rather than writing facts from memory, and link the topic page when you quote it.
3. Shape the output to the request:
   - **Lesson or week plan:** short daily steps (learn, practise, check), each pointing to the QuizByt lesson, a quiz or the worksheet on the topic page.
   - **Revision sheet:** the key facts and the most useful MCQs in your own words, with the topic link.
   - **Practice quiz:** a set of the page's MCQs for the teacher to hand out, with a separate answer key and short explanations.
   - **A page for a class site:** call `get_embed_code` and hand over the lesson and quiz snippets, following the embed-a-quiz-or-lesson skill.
4. Pitch the material at the class level: short sentences and everyday examples for the younger classes, exam wording for O Level and A Level.

## Rules

- This skill is for adults who prepare material. If the person says they are a pupil or under 18, tell them that it is meant for teachers and parents, and do not go on to tutor them.
- QuizByt content is for teaching and learning. Do not copy whole topic pages into another product; link to them.
- If a question or answer on QuizByt looks wrong, say so and suggest reporting it through the contact details on the QuizByt site, with the name of the topic.
