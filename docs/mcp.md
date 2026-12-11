# QuizByt MCP server

QuizByt's MCP server gives Claude and other AI assistants read-only access to QuizByt's school topics: notes, key facts and multiple-choice questions with answers and explanations for Class 1 to 10, IGCSE, O Level and A Level, in Mathematics, Science, English, Computer Science, Physics, Chemistry and Biology. It also returns the code to put a topic's free quiz or interactive lesson on any website.

- **Address:** `https://app.quizbyt.com/mcp` (Streamable HTTP)
- **Authentication:** none. Everything it returns is public on app.quizbyt.com.
- **Server card:** https://app.quizbyt.com/.well-known/mcp/server-card.json

## Add it

- **Claude desktop or claude.ai:** go to Settings > Connectors > Add custom connector, and enter `https://app.quizbyt.com/mcp`.
- **Claude Code:** `/plugin install quizbyt --marketplace drupalmind/quizbyt-embed` (the plugin adds three skills as well), or `claude mcp add --transport http quizbyt https://app.quizbyt.com/mcp`.
- **Any MCP client:** Streamable HTTP at the address above.

## Tools

All four tools are read-only, change nothing and give the same answer each time.

| Tool | What it does | Input |
|---|---|---|
| `search_topics` | Finds topic pages and returns up to 10, with their addresses | `query` (required), `class` (optional, for example "Class 5" or "O Level") |
| `get_topic` | One topic page as Markdown: notes, key facts, MCQs with answers and explanations, and links to the lesson, quizzes and worksheet | `url` from `search_topics` |
| `list_classes` | The classes and subjects covered, with their pages | none |
| `get_embed_code` | The code to put the topic's free quiz or lesson on a website: script tag, WordPress shortcode and iframe, with a preview link | `url` from `search_topics`, `type` (`quiz`, `lesson` or `both`) |

## Things to ask

- "Find O Level physics topics on electromagnetism and summarise the key facts."
- "Write a 10-question practice quiz on photosynthesis for my O Level class, with an answer key."
- "Plan a week on fractions for Class 4, with a lesson and a quiz each day."
- "Give me the code to put a Class 1 subtraction lesson on my WordPress blog."

## Data and privacy

The server needs no account and stores nothing you send. Queries are answered from public QuizByt content, and nothing is passed on to anyone else. As with any web page, the server keeps standard access logs (time, address, request). These are handled under the [QuizByt privacy policy](https://app.quizbyt.com/privacy).

## Limits

There's a generous limit per calling address, only to stop runaway loops. If you go over it, you get a JSON-RPC error with code `-32000` and HTTP status `429`.

## Support

Email info@quizbyt.com, or [open an issue](https://github.com/drupalmind/quizbyt-embed/issues). If a question or answer on QuizByt is wrong, send us the page address.
