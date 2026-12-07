<?php
// HTML -> PDF with PHP curl. Output: out/php.pdf
$base = getenv('PDFIO_BASE_URL') ?: 'https://api.pdfio.dev';
$ch = curl_init("$base/v1/pdf");
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . getenv('PDFIO_API_KEY'), 'Content-Type: application/json'],
    CURLOPT_POSTFIELDS => json_encode(['html' => '<h1>Hello from pdfio</h1>', 'format' => 'A4']),
]);
$body = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
if ($status !== 200) {
    $e = json_decode($body, true)['error'];
    fwrite(STDERR, "{$e['code']}: {$e['message']}\n");
    exit(1);
}
@mkdir(__DIR__ . '/out', 0777, true);
file_put_contents(__DIR__ . '/out/php.pdf', $body);
echo "wrote out/php.pdf\n";
