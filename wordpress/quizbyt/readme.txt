=== QuizByt ===
Contributors: drupalmind
Tags: quiz, education, lesson, school, teacher
Requires at least: 6.1
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.1
License: MIT
License URI: https://opensource.org/licenses/MIT

Put a free, self-marking quiz or an interactive lesson in any post or page. Pick a class, a subject and a topic.

== Description ==

QuizByt has free quizzes and interactive lessons for Class 1 to 10, IGCSE, O Level and A Level, in Mathematics, Science, English, Computer Science, Physics, Chemistry and Biology. This plugin lets a teacher, a school or a blogger put them on a WordPress site in a few clicks.

* **Pick, don't search.** Choose a class, a subject and a topic from lists. The plugin shows a preview and writes the shortcode.
* **Quizzes that mark themselves.** Every answer is marked on the spot and explained, and the quiz ends with a score.
* **Interactive lessons.** The same lessons students read on QuizByt, with their activities, worked examples and checks.
* **No account, no API key, no cookies.** Visitors don't sign in. The embed sets no cookies and tracks no one.
* **Fits your page.** The frame grows to fit its content, on phones and on desktops.

Use the **QuizByt quiz or lesson** block in the editor, or the shortcode:

`[quizbyt class="class-5" subject="mathematics" topic="decimals" type="quiz"]`

`type` can be `quiz` or `lesson`. Settings > QuizByt lists every class, subject and topic.

== External services ==

This plugin shows content from QuizByt (https://app.quizbyt.com), an education service.

* Each quiz or lesson is shown in an iframe loaded from `https://app.quizbyt.com/embed/...` when a visitor views a page that contains one. The visitor's browser sends the usual request data to QuizByt, such as the IP address, the user agent and the page address as the referrer. The embed sets no cookies.
* When an editor opens the block or Settings > QuizByt, your server fetches the list of topics from `https://app.quizbyt.com/embed/catalog.json` and caches it for twelve hours. Nothing about your site or your users is sent.

QuizByt terms: https://app.quizbyt.com/terms. Privacy policy: https://app.quizbyt.com/privacy

== Installation ==

1. Upload the `quizbyt` folder to `/wp-content/plugins/`, or install it from Plugins > Add New.
2. Activate it.
3. Add the **QuizByt quiz or lesson** block to a post, or copy a shortcode from Settings > QuizByt.

== Frequently Asked Questions ==

= Does it cost anything? =

No. The free quiz and the free lesson of every topic can be embedded by anyone. A teacher or school account on QuizByt can embed every quiz from https://app.quizbyt.com/embed.

= Do my students need an account? =

No. They answer the quiz or read the lesson right on your page.

= Can I change the height? =

The frame fits its content by itself. You can set a starting height with `height="700"` and a width limit with `max_width="720px"`.

= Can I show one particular quiz? =

Yes: `[quizbyt quiz="c5_math_decimals_e1"]`. Quiz ids are on https://app.quizbyt.com/embed and in the QuizByt API.

= I am building an app, not a WordPress site =

The QuizByt API gives you the questions as JSON. See https://app.quizbyt.com/developer/docs

== Screenshots ==

1. The picker in Settings > QuizByt, with a live preview.
2. A quiz in a blog post.
3. An interactive lesson in a page.

== Changelog ==

= 1.0.1 =
* Plugin name shortened to QuizByt for the WordPress.org directory. Tested with WordPress 7.1.

= 1.0.0 =
* First release: block, shortcode, settings picker, quizzes and lessons by class, subject and topic.
