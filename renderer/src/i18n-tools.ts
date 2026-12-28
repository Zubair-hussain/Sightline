/* Strings for the free tools, keyed by language. */

export const TOOLS_EN = {
  'tl.lead': 'Check one thing quickly, without a full audit.',
  'tl.browser': 'Opens in your browser',
  'tl.imp': 'Simulate impressions, clicks and position in a test search index.',
  'tl.rank': 'See your own Google Search Console data. Needs a Google sign-in.',
  'tl.index': 'Send your sitemap and pages to Google.',
  'tl.weekly': 'Get a free report about your site by email every week.',
  'tl.package': 'Use Sightline from the command line and in AI apps.',
  'tl.busy': 'Reading the site…',
  'tl.built': 'Built with',
  'tl.passed': 'Already right',
  'tl.copy': 'Copy',
  'tl.copied': 'Copied',
  'tl.notCopied': 'Could not copy',
  'og.title': 'Open Graph checker',
  'og.lead': 'See how your link looks on Facebook, LinkedIn, X and WhatsApp, and what to fix.',
  'og.run': 'Check preview',
  'og.good': 'Your link previews look right',
  'og.look': 'How your link looks when shared',
  'og.noImage': 'No preview image',
  'og.fix': 'What to fix',
  'og.tags': 'Tags to paste into <head>',
  'og.found': 'Tags found on the page',
  'sm.title': 'Sitemap generator',
  'sm.lead': 'Reads your public pages and writes a sitemap.xml, with the steps to publish it.',
  'sm.run': 'Generate sitemap',
  'sm.tree': 'Pages found',
  'sm.save': 'Download',
  'sm.skipped': 'Left out',
  'sm.setup': 'Set it up on {a}',
  'sm.prompt': 'Prompt for your AI assistant',
};

type ToolsKey = keyof typeof TOOLS_EN;
const KEYS = Object.keys(TOOLS_EN) as ToolsKey[];
/** One line per string, in the order of TOOLS_EN above. */
const list = (lines: string): Record<ToolsKey, string> => {
  const values = lines.trim().split('\n').map((x) => x.trim());
  return Object.fromEntries(KEYS.map((k, i) => [k, values[i]])) as Record<ToolsKey, string>;
};

export const TOOLS: Record<string, Record<ToolsKey, string>> = {
  es: list(`
    Comprueba una sola cosa rápidamente, sin una auditoría completa.
    Se abre en tu navegador
    Simula impresiones, clics y posición en un índice de prueba.
    Consulta tus propios datos de Google Search Console. Requiere iniciar sesión en Google.
    Envía tu sitemap y tus páginas a Google.
    Recibe cada semana un informe gratuito de tu sitio por correo.
    Usa Sightline desde la línea de comandos y en apps de IA.
    Leyendo el sitio…
    Hecho con
    Ya está bien
    Copiar
    Copiado
    No se pudo copiar
    Comprobador de Open Graph
    Mira cómo se ve tu enlace en Facebook, LinkedIn, X y WhatsApp, y qué corregir.
    Comprobar vista previa
    Las vistas previas de tu enlace se ven bien
    Cómo se ve tu enlace al compartirlo
    Sin imagen de vista previa
    Qué corregir
    Etiquetas para pegar en <head>
    Etiquetas encontradas en la página
    Generador de sitemap
    Lee tus páginas públicas y crea un sitemap.xml, con los pasos para publicarlo.
    Generar sitemap
    Páginas encontradas
    Descargar
    Omitidas
    Configúralo en {a}
    Instrucción para tu asistente de IA
  `),
  fr: list(`
    Vérifiez un seul point rapidement, sans audit complet.
    S’ouvre dans votre navigateur
    Simulez impressions, clics et position dans un index de test.
    Consultez vos données Google Search Console. Connexion Google requise.
    Envoyez votre sitemap et vos pages à Google.
    Recevez chaque semaine un rapport gratuit sur votre site par e-mail.
    Utilisez Sightline en ligne de commande et dans les applis d’IA.
    Lecture du site…
    Créé avec
    Déjà correct
    Copier
    Copié
    Copie impossible
    Vérificateur Open Graph
    Voyez votre lien sur Facebook, LinkedIn, X et WhatsApp, et ce qu’il faut corriger.
    Vérifier l’aperçu
    Les aperçus de votre lien sont corrects
    Votre lien une fois partagé
    Pas d’image d’aperçu
    À corriger
    Balises à coller dans <head>
    Balises trouvées sur la page
    Générateur de sitemap
    Lit vos pages publiques et crée un sitemap.xml, avec les étapes pour le publier.
    Générer le sitemap
    Pages trouvées
    Télécharger
    Ignorées
    À installer sur {a}
    Consigne pour votre assistant IA
  `),
  de: list(`
    Eine Sache schnell prüfen, ohne vollständige Prüfung.
    Öffnet sich im Browser
    Impressionen, Klicks und Position in einem Testindex simulieren.
    Deine eigenen Daten aus der Google Search Console. Google-Anmeldung nötig.
    Sitemap und Seiten an Google senden.
    Jede Woche ein kostenloser Bericht über deine Website per E-Mail.
    Sightline in der Befehlszeile und in KI-Apps nutzen.
    Website wird gelesen…
    Erstellt mit
    Bereits richtig
    Kopieren
    Kopiert
    Kopieren nicht möglich
    Open-Graph-Prüfer
    Sieh, wie dein Link auf Facebook, LinkedIn, X und WhatsApp aussieht und was zu beheben ist.
    Vorschau prüfen
    Deine Linkvorschauen sehen richtig aus
    So sieht dein geteilter Link aus
    Kein Vorschaubild
    Was zu beheben ist
    Tags zum Einfügen in <head>
    Auf der Seite gefundene Tags
    Sitemap-Generator
    Liest deine öffentlichen Seiten und erstellt eine sitemap.xml samt Anleitung zum Veröffentlichen.
    Sitemap erstellen
    Gefundene Seiten
    Herunterladen
    Ausgelassen
    Einrichten auf {a}
    Prompt für deinen KI-Assistenten
  `),
  pt: list(`
    Verifique uma coisa rapidamente, sem auditoria completa.
    Abre no navegador
    Simule impressões, cliques e posição em um índice de teste.
    Veja seus próprios dados do Google Search Console. Requer login do Google.
    Envie seu sitemap e suas páginas ao Google.
    Receba toda semana por e-mail um relatório gratuito do seu site.
    Use o Sightline na linha de comando e em apps de IA.
    Lendo o site…
    Feito com
    Já está certo
    Copiar
    Copiado
    Não foi possível copiar
    Verificador de Open Graph
    Veja como seu link aparece no Facebook, LinkedIn, X e WhatsApp, e o que corrigir.
    Verificar prévia
    As prévias do seu link estão certas
    Como seu link aparece ao ser compartilhado
    Sem imagem de prévia
    O que corrigir
    Tags para colar em <head>
    Tags encontradas na página
    Gerador de sitemap
    Lê suas páginas públicas e cria um sitemap.xml, com os passos para publicá-lo.
    Gerar sitemap
    Páginas encontradas
    Baixar
    Deixadas de fora
    Configure em {a}
    Prompt para seu assistente de IA
  `),
  it: list(`
    Controlla una cosa sola, senza un audit completo.
    Si apre nel browser
    Simula impressioni, clic e posizione in un indice di prova.
    Vedi i tuoi dati di Google Search Console. Serve l’accesso Google.
    Invia sitemap e pagine a Google.
    Ricevi ogni settimana via email un report gratuito sul tuo sito.
    Usa Sightline da riga di comando e nelle app di IA.
    Lettura del sito…
    Realizzato con
    Già a posto
    Copia
    Copiato
    Impossibile copiare
    Verifica Open Graph
    Guarda come appare il tuo link su Facebook, LinkedIn, X e WhatsApp e cosa correggere.
    Controlla anteprima
    Le anteprime del tuo link sono corrette
    Come appare il tuo link condiviso
    Nessuna immagine di anteprima
    Cosa correggere
    Tag da incollare in <head>
    Tag trovati nella pagina
    Generatore di sitemap
    Legge le pagine pubbliche e crea una sitemap.xml, con i passaggi per pubblicarla.
    Genera sitemap
    Pagine trovate
    Scarica
    Escluse
    Configurala su {a}
    Prompt per il tuo assistente IA
  `),
  ru: list(`
    Быстро проверьте что-то одно, без полного аудита.
    Откроется в браузере
    Смоделируйте показы, клики и позицию в тестовом индексе.
    Ваши данные Google Search Console. Нужен вход в Google.
    Отправьте карту сайта и страницы в Google.
    Бесплатный отчёт о вашем сайте по почте каждую неделю.
    Sightline в командной строке и в ИИ-приложениях.
    Читаем сайт…
    Сделано на
    Уже правильно
    Копировать
    Скопировано
    Не удалось скопировать
    Проверка Open Graph
    Посмотрите, как ваша ссылка выглядит в Facebook, LinkedIn, X и WhatsApp и что исправить.
    Проверить превью
    Превью вашей ссылки в порядке
    Как выглядит ваша ссылка
    Нет изображения
    Что исправить
    Теги для вставки в <head>
    Теги на странице
    Генератор карты сайта
    Читает открытые страницы и создаёт sitemap.xml с инструкцией по публикации.
    Создать карту сайта
    Найдено страниц
    Скачать
    Пропущено
    Как установить: {a}
    Запрос для вашего ИИ-помощника
  `),
  tr: list(`
    Tam denetim yapmadan tek bir şeyi hızlıca kontrol edin.
    Tarayıcınızda açılır
    Test dizininde gösterim, tıklama ve sıralamayı canlandırın.
    Kendi Google Search Console verilerinizi görün. Google girişi gerekir.
    Site haritanızı ve sayfalarınızı Google’a gönderin.
    Sitenizle ilgili ücretsiz raporu her hafta e-postayla alın.
    Sightline’ı komut satırında ve yapay zekâ uygulamalarında kullanın.
    Site okunuyor…
    Altyapı
    Zaten doğru
    Kopyala
    Kopyalandı
    Kopyalanamadı
    Open Graph denetleyicisi
    Bağlantınızın Facebook, LinkedIn, X ve WhatsApp’ta nasıl göründüğünü ve neyi düzelteceğinizi görün.
    Önizlemeyi kontrol et
    Bağlantı önizlemeleriniz doğru görünüyor
    Bağlantınız paylaşıldığında nasıl görünür
    Önizleme görseli yok
    Düzeltilecekler
    <head> içine yapıştırılacak etiketler
    Sayfada bulunan etiketler
    Site haritası oluşturucu
    Herkese açık sayfalarınızı okur, sitemap.xml dosyasını ve yayımlama adımlarını hazırlar.
    Site haritası oluştur
    Bulunan sayfalar
    İndir
    Dışarıda bırakılan
    Kurulum: {a}
    Yapay zekâ asistanınız için istem
  `),
  ar: list(`
    افحص شيئًا واحدًا بسرعة دون تدقيق كامل.
    يفتح في متصفحك
    حاكِ مرات الظهور والنقرات والترتيب في فهرس تجريبي.
    اطّلع على بياناتك في Google Search Console. يلزم تسجيل الدخول إلى Google.
    أرسل خريطة موقعك وصفحاتك إلى Google.
    استلم تقريرًا مجانيًا عن موقعك بالبريد كل أسبوع.
    استخدم Sightline من سطر الأوامر وفي تطبيقات الذكاء الاصطناعي.
    جارٍ قراءة الموقع…
    مبني باستخدام
    صحيح بالفعل
    نسخ
    تم النسخ
    تعذّر النسخ
    فاحص Open Graph
    شاهد كيف يظهر رابطك على Facebook وLinkedIn وX وWhatsApp وما يجب إصلاحه.
    فحص المعاينة
    معاينات رابطك سليمة
    كيف يظهر رابطك عند مشاركته
    لا توجد صورة معاينة
    ما يجب إصلاحه
    وسوم للصقها داخل <head>
    الوسوم الموجودة في الصفحة
    منشئ خريطة الموقع
    يقرأ صفحاتك العامة وينشئ ملف sitemap.xml مع خطوات نشره.
    إنشاء خريطة الموقع
    الصفحات الموجودة
    تنزيل
    المستبعدة
    الإعداد على {a}
    طلب جاهز لمساعد الذكاء الاصطناعي
  `),
  ur: list(`
    مکمل آڈٹ کے بغیر ایک چیز جلدی سے چیک کریں۔
    آپ کے براؤزر میں کھلتا ہے
    آزمائشی سرچ انڈیکس میں امپریشن، کلک اور پوزیشن دیکھیں۔
    اپنا Google Search Console ڈیٹا دیکھیں۔ Google سائن اِن ضروری ہے۔
    اپنا سائٹ میپ اور صفحات Google کو بھیجیں۔
    ہر ہفتے ای میل پر اپنی سائٹ کی مفت رپورٹ پائیں۔
    Sightline کو کمانڈ لائن اور AI ایپس میں استعمال کریں۔
    سائٹ پڑھی جا رہی ہے…
    کس سے بنی ہے
    پہلے سے درست
    کاپی کریں
    کاپی ہو گیا
    کاپی نہیں ہو سکا
    Open Graph چیکر
    دیکھیں کہ آپ کا لنک Facebook، LinkedIn، X اور WhatsApp پر کیسا لگتا ہے اور کیا ٹھیک کرنا ہے۔
    پری ویو چیک کریں
    آپ کے لنک کے پری ویو درست ہیں
    شیئر کرنے پر آپ کا لنک کیسا لگتا ہے
    پری ویو تصویر نہیں ہے
    کیا ٹھیک کرنا ہے
    <head> میں پیسٹ کرنے کے ٹیگ
    صفحے پر ملنے والے ٹیگ
    سائٹ میپ بنانے والا
    آپ کے عوامی صفحات پڑھ کر sitemap.xml بناتا ہے اور شائع کرنے کا طریقہ بتاتا ہے۔
    سائٹ میپ بنائیں
    ملنے والے صفحات
    ڈاؤن لوڈ
    چھوڑے گئے
    {a} پر سیٹ اپ کریں
    آپ کے AI اسسٹنٹ کے لیے ہدایت
  `),
  hi: list(`
    पूरे ऑडिट के बिना एक चीज़ जल्दी जाँचें।
    आपके ब्राउज़र में खुलता है
    टेस्ट सर्च इंडेक्स में इंप्रेशन, क्लिक और पोज़िशन देखें।
    अपना Google Search Console डेटा देखें। Google साइन-इन ज़रूरी है।
    अपना साइटमैप और पेज Google को भेजें।
    हर हफ़्ते ईमेल पर अपनी साइट की मुफ़्त रिपोर्ट पाएँ।
    Sightline को कमांड लाइन और AI ऐप्स में इस्तेमाल करें।
    साइट पढ़ी जा रही है…
    किससे बनी है
    पहले से सही
    कॉपी करें
    कॉपी हो गया
    कॉपी नहीं हो सका
    Open Graph चेकर
    देखें कि आपका लिंक Facebook, LinkedIn, X और WhatsApp पर कैसा दिखता है और क्या ठीक करना है।
    प्रीव्यू जाँचें
    आपके लिंक के प्रीव्यू सही हैं
    शेयर करने पर आपका लिंक कैसा दिखता है
    प्रीव्यू इमेज नहीं है
    क्या ठीक करना है
    <head> में पेस्ट करने के टैग
    पेज पर मिले टैग
    साइटमैप जनरेटर
    आपके सार्वजनिक पेज पढ़कर sitemap.xml बनाता है और उसे प्रकाशित करने के चरण बताता है।
    साइटमैप बनाएँ
    मिले हुए पेज
    डाउनलोड
    छोड़े गए
    {a} पर सेट अप करें
    आपके AI असिस्टेंट के लिए प्रॉम्प्ट
  `),
  zh: list(`
    无需完整审核，快速检查一项内容。
    在浏览器中打开
    在测试搜索索引中模拟展示、点击和排名。
    查看您自己的 Google Search Console 数据，需要登录 Google。
    将站点地图和网页提交给 Google。
    每周通过电子邮件免费接收网站报告。
    在命令行和 AI 应用中使用 Sightline。
    正在读取网站…
    构建工具
    已经正确
    复制
    已复制
    无法复制
    Open Graph 检查器
    查看您的链接在 Facebook、LinkedIn、X 和 WhatsApp 上的显示效果以及需要修复的内容。
    检查预览
    您的链接预览显示正常
    分享后链接的显示效果
    没有预览图片
    需要修复的内容
    粘贴到 <head> 的标签
    页面中找到的标签
    站点地图生成器
    读取您的公开网页并生成 sitemap.xml，附发布步骤。
    生成站点地图
    找到的网页
    下载
    已排除
    在 {a} 上设置
    给 AI 助手的提示词
  `),
  ja: list(`
    完全な監査をせずに、1 つの項目をすばやく確認します。
    ブラウザで開きます
    テスト用の検索インデックスで表示回数、クリック、順位を試せます。
    自分の Google Search Console データを表示します。Google ログインが必要です。
    サイトマップとページを Google に送信します。
    サイトの無料レポートを毎週メールで受け取れます。
    コマンドラインや AI アプリで Sightline を使えます。
    サイトを読み取り中…
    使用技術
    問題なし
    コピー
    コピーしました
    コピーできませんでした
    Open Graph チェッカー
    Facebook、LinkedIn、X、WhatsApp でのリンクの見え方と直す点を確認します。
    プレビューを確認
    リンクのプレビューは正常です
    共有したときのリンクの見え方
    プレビュー画像なし
    直す点
    <head> に貼り付けるタグ
    ページで見つかったタグ
    サイトマップ作成
    公開ページを読み取り、sitemap.xml と公開手順を作成します。
    サイトマップを作成
    見つかったページ
    ダウンロード
    除外
    {a} での設定方法
    AI アシスタント用プロンプト
  `),
  ko: list(`
    전체 점검 없이 한 가지만 빠르게 확인하세요.
    브라우저에서 열립니다
    테스트 검색 색인에서 노출, 클릭, 순위를 시뮬레이션합니다.
    내 Google Search Console 데이터를 확인합니다. Google 로그인이 필요합니다.
    사이트맵과 페이지를 Google에 제출합니다.
    매주 이메일로 무료 사이트 보고서를 받아 보세요.
    명령줄과 AI 앱에서 Sightline을 사용하세요.
    사이트를 읽는 중…
    제작 도구
    이미 올바름
    복사
    복사됨
    복사할 수 없음
    Open Graph 검사기
    Facebook, LinkedIn, X, WhatsApp에서 링크가 어떻게 보이는지와 고칠 점을 확인하세요.
    미리보기 확인
    링크 미리보기가 올바릅니다
    공유했을 때 링크 모습
    미리보기 이미지 없음
    고칠 점
    <head>에 붙여넣을 태그
    페이지에서 찾은 태그
    사이트맵 생성기
    공개 페이지를 읽어 sitemap.xml과 게시 방법을 만들어 줍니다.
    사이트맵 만들기
    찾은 페이지
    다운로드
    제외됨
    {a}에서 설정하기
    AI 도우미용 프롬프트
  `),
};
