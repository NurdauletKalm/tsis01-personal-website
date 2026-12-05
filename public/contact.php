<?php
// Contact form handler (FR-11, NFR-05, NFR-08). PHP 8. Never echoes user input.
declare(strict_types=1);

// Review R5: never show PHP errors or paths to visitors.
ini_set('display_errors', '0');

const LANGS = ['kk', 'ru', 'en'];
const RATE_LIMIT_SECONDS = 60;
const MAX_STORE_BYTES = 1000000; // Review R1: cap messages.jsonl at ~1 MB so the free-host quota cannot be filled.

$privateDir = __DIR__ . '/private';
$rateDir = $privateDir . '/ratelimit';
$messagesFile = $privateDir . '/messages.jsonl';

$wantsJson = str_contains((string)($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json');
$lang = (string)($_POST['lang'] ?? 'en');
if (!in_array($lang, LANGS, true)) {
    $lang = 'en';
}

/** Send the result as JSON (fetch) or as a redirect back to the form (no-JS). */
function respond(string $code, int $httpStatus = 200): void
{
    global $wantsJson, $lang;
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if ($wantsJson) {
        http_response_code($httpStatus);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $code === 'ok', 'code' => $code]);
    } else {
        // ?status= is read by main.js; #status-<code> reveals the matching message via CSS :target without JS.
        header('Location: /' . $lang . '/contact.html?status=' . rawurlencode($code) . '#status-' . rawurlencode($code), true, 303);
    }
    exit;
}

set_exception_handler(static function (): void { respond('serverError', 500); });

/** Review R5/R9: accept only plain strings; trim Unicode whitespace (incl. NBSP) like the client does. */
function field(string $key): string
{
    $v = $_POST[$key] ?? '';
    if (!is_string($v)) {
        return '';
    }
    $t = preg_replace('/^[\s\x{00A0}\x{2000}-\x{200B}\x{3000}]+|[\s\x{00A0}\x{2000}-\x{200B}\x{3000}]+$/u', '', $v);
    return $t === null ? '' : $t;
}

function text_length(string $s): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($s, 'UTF-8');
    }
    $n = preg_match_all('/./us', $s);
    return $n === false ? strlen($s) : $n;
}

// 1. POST only.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    if ($wantsJson) {
        respond('serverError', 405);
    }
    http_response_code(405);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Method Not Allowed';
    exit;
}

// 2. Same-origin check (CSRF protection): Origin or Referer host must equal HTTP_HOST.
$host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
$source = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if ($source === '' || $source === 'null') {
    $source = (string)($_SERVER['HTTP_REFERER'] ?? '');
}
$sourceHost = strtolower((string)(parse_url($source, PHP_URL_HOST) ?? ''));
$sourcePort = parse_url($source, PHP_URL_PORT);
if ($sourcePort !== null && $sourcePort !== false) {
    $sourceHost .= ':' . $sourcePort;
}
if ($host === '' || $sourceHost === '' || !hash_equals($host, $sourceHost)) {
    respond('serverError', 403);
}

// 3. Honeypot: real visitors never fill the hidden "website" field.
if (field('website') !== '') {
    respond('serverError', 400);
}

// 4. Trim and validate.
$name = field('name');
$email = field('email');
$message = field('message');

$nameLen = text_length($name);
if ($nameLen < 2 || $nameLen > 60) {
    respond('nameRequired', 400);
}
if (strlen($email) > 254 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    respond('emailInvalid', 400);
}
$messageLen = text_length($message);
if ($messageLen < 10 || $messageLen > 2000) {
    respond('messageLength', 400);
}

// 5. Storage folders (protected by private/.htaccess).
if (!is_dir($rateDir) && !@mkdir($rateDir, 0700, true) && !is_dir($rateDir)) {
    respond('serverError', 500);
}

// Salt for hashing IP addresses: generated on the server, never committed.
$saltFile = $privateDir . '/salt.txt';
$salt = is_file($saltFile) ? trim((string)@file_get_contents($saltFile)) : '';
if ($salt === '') {
    $salt = bin2hex(random_bytes(32));
    if (@file_put_contents($saltFile, $salt, LOCK_EX) === false) {
        respond('serverError', 500);
    }
}

// 6. Rate limit: one message per 60 s per hashed IP.
$ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateFile = $rateDir . '/' . hash('sha256', $ip . $salt);
$now = time();

// Review R1: delete rate-limit entries older than the window, so no IP hash is kept longer than 60 s.
foreach ((array)@glob($rateDir . '/*') as $old) {
    if (is_string($old) && @filemtime($old) !== false && @filemtime($old) < $now - RATE_LIMIT_SECONDS) {
        @unlink($old);
    }
}

// Review R2: read-check-write under an exclusive lock, so parallel requests cannot all pass.
$rate = @fopen($rateFile, 'c+');
if ($rate === false || !flock($rate, LOCK_EX)) {
    respond('serverError', 500);
}
$last = (int)stream_get_contents($rate);
if ($last > 0 && ($now - $last) < RATE_LIMIT_SECONDS) {
    flock($rate, LOCK_UN);
    fclose($rate);
    respond('tooFast', 429);
}

// Review R1: refuse new messages when the store is full (the owner reads and clears it).
clearstatcache(true, $messagesFile);
if (is_file($messagesFile) && (int)@filesize($messagesFile) > MAX_STORE_BYTES) {
    flock($rate, LOCK_UN);
    fclose($rate);
    respond('serverError', 503);
}

// 7. Store the message as one JSON line (no IP address).
$record = json_encode([
    'time' => gmdate('c', $now),
    'lang' => $lang,
    'name' => $name,
    'email' => $email,
    'message' => $message,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);

if ($record === false || @file_put_contents($messagesFile, $record . "\n", FILE_APPEND | LOCK_EX) === false) {
    flock($rate, LOCK_UN);
    fclose($rate);
    respond('serverError', 500);
}
ftruncate($rate, 0);
rewind($rate);
fwrite($rate, (string)$now);
fflush($rate);
flock($rate, LOCK_UN);
fclose($rate);

respond('ok', 200);
