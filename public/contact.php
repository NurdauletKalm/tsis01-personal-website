<?php
// Contact form handler (FR-11, NFR-05, NFR-08). PHP 8. Never echoes user input.
declare(strict_types=1);

const LANGS = ['kk', 'ru', 'en'];
const RATE_LIMIT_SECONDS = 60;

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
if (trim((string)($_POST['website'] ?? '')) !== '') {
    respond('serverError', 400);
}

// 4. Trim and validate.
$name = trim((string)($_POST['name'] ?? ''));
$email = trim((string)($_POST['email'] ?? ''));
$message = trim((string)($_POST['message'] ?? ''));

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
$last = is_file($rateFile) ? (int)@file_get_contents($rateFile) : 0;
if ($last > 0 && ($now - $last) < RATE_LIMIT_SECONDS) {
    respond('tooFast', 429);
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
    respond('serverError', 500);
}
@file_put_contents($rateFile, (string)$now, LOCK_EX);

respond('ok', 200);
