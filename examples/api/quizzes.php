<?php
// Composer: no library needed, plain curl.
$key = getenv('QUIZBYT_KEY');          // never in the code
$base = 'https://app.quizbyt.com/api/v1';                 // or /api/v1/beta on the beta plan

function quizbyt(string $path, string $key, string $base): array {
  $ch = curl_init($base . $path);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $key, 'Accept: application/json', 'Referer: https://yoursite.example/'],  // the site your key is bound to
  ]);
  $body = curl_exec($ch);
  $status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
  curl_close($ch);
  $data = json_decode($body, true);
  if ($status !== 200) {
    throw new RuntimeException($data['error'] . ': ' . $data['message']);
  }
  return $data;
}

$list = quizbyt('/quizzes?class=class-5&subject=mathematics&per_page=5', $key, $base);
foreach ($list['quizzes'] as $q) {
  echo $q['title'], ' (', $q['questions'], " questions)\n";
}
$quiz = quizbyt('/quizzes/' . $list['quizzes'][0]['id'], $key, $base);
foreach ($quiz['questions'] as $qq) {
  echo $qq['number'], '. ', $qq['text'], ' -> ', $qq['answer'], "\n";
}
