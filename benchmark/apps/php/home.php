<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Harbour Street Bakery: bread, cakes and coffee</title>
<link rel="canonical" href="<?= $origin ?>/">
<link rel="alternate" hreflang="en-UK" href="<?= $origin ?>/">
<link rel="alternate" hreflang="fr" href="<?= $origin ?>/fr">
<meta property="og:title" content="Harbour Street Bakery">
<meta property="og:description" content="Bread baked every morning on Harbour Street, with cakes and coffee.">
<meta property="og:type" content="website">
<meta property="og:url" content="<?= $origin ?>/">
<meta property="og:image" content="<?= $origin ?>/missing-share-image.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Bakery","name":"Harbour Street Bakery",}</script>
<script src="/blocking.js"></script>
<style>
body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px;color:#222}
.faint{color:#c9c9c9;background:#fff}
</style>
</head>
<body>
<h1>Harbour Street Bakery</h1>
<div id="late"></div>
<h1>Baked this morning</h1>
<p>We bake 14 kinds of bread from 4 am. The rye takes two days, because the starter is fed twice.</p>
<p class="faint">Open Tuesday to Sunday, 7 am to 3 pm. Closed on Monday.</p>
<img src="/bread.bmp" width="600" height="400">
<p><a href="/no-such-page">See the full menu</a>, or <a href="/old-1">read about the starter</a>.</p>
<p>To order a cake <a href="/cakes">click here</a>. <a href="/basket"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M4 6h16l-2 12H6z"/></svg></a></p>
<form action="/order"><input type="text" name="phone"><button>Order</button></form>
<h2>All 120 loaves</h2>
<ul><?php foreach ($loaves as $loaf): ?><li><?= htmlspecialchars($loaf) ?></li>
<?php endforeach ?></ul>
<script src="/app.js"></script>
</body>
</html>
