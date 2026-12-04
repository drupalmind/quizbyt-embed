import java.net.URI;
import java.net.http.*;

public class QuizByt {
  static final String BASE = "https://app.quizbyt.com/api/v1";   // or /api/v1/beta
  static final String KEY = System.getenv("QUIZBYT_KEY");

  static String get(String path) throws Exception {
    HttpClient client = HttpClient.newHttpClient();
    HttpRequest req = HttpRequest.newBuilder(URI.create(BASE + path))
        .header("Authorization", "Bearer " + KEY)
        .header("Accept", "application/json")
        .header("Referer", "https://yoursite.example/")   // the site your key is bound to
        .GET().build();
    HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
    if (res.statusCode() != 200) {
      throw new RuntimeException("QuizByt " + res.statusCode() + ": " + res.body());
    }
    return res.body();   // parse with Jackson or Gson
  }

  public static void main(String[] args) throws Exception {
    System.out.println(get("/quizzes?class=class-5&subject=mathematics&per_page=5"));
    System.out.println(get("/quizzes/c5_math_decimals_e1"));
  }
}
