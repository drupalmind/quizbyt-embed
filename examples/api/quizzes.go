package main

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
)

type Quiz struct {
	ID        string `json:"id"`
	Title     string `json:"title"`
	Questions int    `json:"questions"`
}

func get(path string, out any) error {
	req, _ := http.NewRequest("GET", "https://app.quizbyt.com/api/v1"+path, nil)
	req.Header.Set("Authorization", "Bearer "+os.Getenv("QUIZBYT_KEY"))
	req.Header.Set("Referer", "https://yoursite.example/") // the site your key is bound to
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != 200 {
		var e struct{ Error, Message string }
		json.NewDecoder(res.Body).Decode(&e)
		return fmt.Errorf("%s: %s", e.Error, e.Message)
	}
	return json.NewDecoder(res.Body).Decode(out)
}

func main() {
	var list struct{ Quizzes []Quiz }
	if err := get("/quizzes?class=class-5&subject=mathematics&per_page=5", &list); err != nil {
		panic(err)
	}
	for _, q := range list.Quizzes {
		fmt.Printf("%s (%d questions)\n", q.Title, q.Questions)
	}
}
