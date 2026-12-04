// .NET 6+, no packages needed. Keep the key on the server.
using System.Net.Http.Headers;
using System.Text.Json;

var baseUrl = "https://app.quizbyt.com/api/v1";   // or /api/v1/beta on the beta plan
var http = new HttpClient();
http.DefaultRequestHeaders.Authorization =
    new AuthenticationHeaderValue("Bearer", Environment.GetEnvironmentVariable("QUIZBYT_KEY"));
http.DefaultRequestHeaders.Referrer = new Uri("https://yoursite.example/"); // the site your key is bound to

async Task<JsonElement> Quizbyt(string path)
{
    var res = await http.GetAsync(baseUrl + path);
    var data = JsonDocument.Parse(await res.Content.ReadAsStringAsync()).RootElement;
    if (!res.IsSuccessStatusCode)
        throw new Exception($"{data.GetProperty("error")}: {data.GetProperty("message")}");
    return data;
}

var list = await Quizbyt("/quizzes?class=class-5&subject=mathematics&per_page=5");
foreach (var q in list.GetProperty("quizzes").EnumerateArray())
    Console.WriteLine($"{q.GetProperty("title")} ({q.GetProperty("questions")} questions)");

var id = list.GetProperty("quizzes")[0].GetProperty("id").GetString();
var quiz = await Quizbyt($"/quizzes/{id}");
foreach (var q in quiz.GetProperty("questions").EnumerateArray())
    Console.WriteLine($"{q.GetProperty("number")}. {q.GetProperty("text")} -> {q.GetProperty("answer")}");
