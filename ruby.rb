# HTML -> PDF with Ruby's Net::HTTP. Output: out/ruby.pdf
require "net/http"
require "json"
require "fileutils"

base = ENV.fetch("PDFIO_BASE_URL", "https://api.pdfio.dev")
uri = URI("#{base}/v1/pdf")
req = Net::HTTP::Post.new(uri, "Authorization" => "Bearer #{ENV.fetch('PDFIO_API_KEY')}", "Content-Type" => "application/json")
req.body = { html: "<h1>Hello from pdfio</h1>", format: "A4" }.to_json
res = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https") { |h| h.request(req) }
unless res.is_a?(Net::HTTPSuccess)
  e = JSON.parse(res.body)["error"]
  abort "#{e['code']}: #{e['message']}"
end
dir = File.join(__dir__, "out")
FileUtils.mkdir_p(dir)
File.binwrite(File.join(dir, "ruby.pdf"), res.body)
puts "wrote out/ruby.pdf"
