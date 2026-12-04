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
