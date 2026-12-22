<?php
// The bakery test site in plain PHP, on PHP's built-in server.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$origin = getenv('ORIGIN');
$pages = ['/starter' => 'Our starter', '/cakes' => 'Cakes to order', '/basket' => 'Your basket', '/fr' => 'Boulangerie'];
$files = ['/app.js' => 'text/javascript', '/blocking.js' => 'text/javascript', '/bread.bmp' => 'image/bmp', '/robots.txt' => 'text/plain'];
$moved = ['/old-1' => '/old-2', '/old-2' => '/starter'];

if ($path === '/') {
    setcookie('session', 'abc123');
    $loaves = json_decode(file_get_contents('/shared/loaves.json'));
    require __DIR__ . '/home.php';
} elseif (isset($pages[$path])) {
    $title = $pages[$path];
    require __DIR__ . '/page.php';
} elseif (isset($files[$path])) {
    if ($path === '/blocking.js') usleep(600000);
    header('Content-Type: ' . $files[$path]);
    readfile('/shared' . $path);
} elseif (isset($moved[$path])) {
    header('Location: ' . $moved[$path], true, 301);
} else {
    http_response_code(404);
    $title = 'Not found';
    require __DIR__ . '/page.php';
}
