# Ruby 3, standard library only. Keep the key on the server.
require "net/http"
require "json"

BASE = "https://app.quizbyt.com/api/v1"          # or /api/v1/beta on the beta plan
KEY = ENV.fetch("QUIZBYT_KEY")

def quizbyt(path)
  uri = URI(BASE + path)
  req = Net::HTTP::Get.new(uri)
  req["Authorization"] = "Bearer #{KEY}"
  req["Referer"] = "https://yoursite.example/"   # the site your key is bound to
  res = Net::HTTP.start(uri.host, uri.port, use_ssl: true) { |http| http.request(req) }
  data = JSON.parse(res.body)
  raise "#{data['error']}: #{data['message']}" unless res.is_a?(Net::HTTPSuccess)
  data
end

list = quizbyt("/quizzes?class=class-5&subject=mathematics&per_page=5")
list["quizzes"].each { |q| puts "#{q['title']} (#{q['questions']} questions)" }

quiz = quizbyt("/quizzes/#{list['quizzes'][0]['id']}")
quiz["questions"].each { |q| puts "#{q['number']}. #{q['text']} -> #{q['answer']}" }
