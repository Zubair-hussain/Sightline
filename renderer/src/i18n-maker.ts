/** Texts of the share picture maker. The other languages show English until someone translates them. */
export const MAKER_EN = {
  'mk.title': 'Share picture maker',
  'mk.lead': 'Make the picture people see when your link is shared. Free, on this computer.',
  'mk.example': 'Your page title goes here',
  'mk.page': 'Page address (optional)',
  'mk.fill': 'Fill in from my page',
  'mk.headline': 'Title',
  'mk.sub': 'Description',
  'mk.site': 'Site name',
  'mk.look': 'What should it look like?',
  'mk.lookHint': 'calm, dark blue',
  'mk.size': 'Size',
  'mk.photo': 'Your photo',
  'mk.logo': 'Your logo',
  'mk.change': 'What should change?',
  'mk.changeHint': 'darker, bigger title, mountains',
  'mk.apply': 'Change',
  'mk.darker': 'Darker',
  'mk.lighter': 'Lighter',
  'mk.bigger': 'Bigger title',
  'mk.middle': 'Text in the middle',
  'mk.noIcon': 'No illustration',
  'mk.another': 'New designs',
  'mk.pick': 'Pick a design',
  'mk.history': 'Earlier versions',
  'mk.png': 'Download PNG',
  'mk.svg': 'Download layers (SVG)',
  'mk.ai': 'Paint with Nano Banana 3',
  'mk.aiNote': 'Google paints the background. The title, your wishes and the picture you change are sent to Google through Netlify. There is a small daily limit.',
  'mk.painting': 'Nano Banana 3 is painting…',
  'mk.left': 'AI pictures left today: {n}',
  'mk.unknown': 'That was not understood. Try: {a}',
  'mk.can': 'What it can do',
  'mk.can1': 'Exact text in any language, never misspelled by AI',
  'mk.can2': 'Reads the topic, the feeling and the colour from English words',
  'mk.can3': '10 backgrounds, 20 illustrations and 6 layouts',
  'mk.can4': 'Change it step by step in your own words, and go back',
  'mk.can5': 'Sizes for Facebook, LinkedIn, X, Instagram, stories and Pinterest',
  'mk.can6': 'Your own photo and logo',
  'mk.can7': 'Separate layers you can edit in a drawing app',
  'mk.can8': 'AI backgrounds by Google’s Nano Banana 3',
};

type MakerKey = keyof typeof MAKER_EN;
const KEYS = Object.keys(MAKER_EN) as MakerKey[];
/** One line per string, in the order of MAKER_EN above. */
const list = (lines: string): Record<MakerKey, string> => {
  const values = lines.trim().split('\n').map((x) => x.trim());
  return Object.fromEntries(KEYS.map((k, i) => [k, values[i]])) as Record<MakerKey, string>;
};

export const MAKER: Record<string, Record<MakerKey, string>> = {
  es: list(`
    Creador de imágenes para compartir
    Crea la imagen que se ve al compartir tu enlace. Gratis, en este ordenador.
    Aquí va el título de tu página
    Dirección de la página (opcional)
    Rellenar desde mi página
    Título
    Descripción
    Nombre del sitio
    ¿Qué aspecto debe tener?
    en inglés: calm, dark blue
    Tamaño
    Tu foto
    Tu logotipo
    ¿Qué quieres cambiar?
    en inglés: darker, bigger title, mountains
    Cambiar
    Más oscuro
    Más claro
    Título más grande
    Texto en el centro
    Sin ilustración
    Nuevos diseños
    Elige un diseño
    Versiones anteriores
    Descargar PNG
    Descargar capas (SVG)
    Pintar con Nano Banana 3
    Google pinta el fondo. El título, tus deseos y la imagen que cambies se envían a Google a través de Netlify. Hay un pequeño límite diario.
    Nano Banana 3 está pintando…
    Imágenes con IA que quedan hoy: {n}
    No se ha entendido. Prueba: {a}
    Qué puede hacer
    Texto exacto en cualquier idioma, nunca mal escrito por la IA
    Reconoce el tema, el ambiente y el color a partir de palabras en inglés
    10 fondos, 20 ilustraciones y 6 diseños
    Cámbiala paso a paso con tus palabras y vuelve atrás
    Tamaños para Facebook, LinkedIn, X, Instagram, historias y Pinterest
    Tu propia foto y logotipo
    Capas separadas que puedes editar en un programa de dibujo
    Fondos con IA de Nano Banana 3 de Google
  `),
  fr: list(`
    Créateur d’images de partage
    Créez l’image visible quand votre lien est partagé. Gratuit, sur cet ordinateur.
    Le titre de votre page va ici
    Adresse de la page (facultatif)
    Remplir depuis ma page
    Titre
    Description
    Nom du site
    À quoi doit-elle ressembler ?
    en anglais : calm, dark blue
    Taille
    Votre photo
    Votre logo
    Que faut-il changer ?
    en anglais : darker, bigger title, mountains
    Modifier
    Plus sombre
    Plus clair
    Titre plus grand
    Texte au centre
    Sans illustration
    Nouveaux designs
    Choisissez un design
    Versions précédentes
    Télécharger le PNG
    Télécharger les calques (SVG)
    Peindre avec Nano Banana 3
    Google peint l’arrière-plan. Le titre, vos souhaits et l’image modifiée sont envoyés à Google via Netlify. Il y a une petite limite par jour.
    Nano Banana 3 est en train de peindre…
    Images IA restantes aujourd’hui : {n}
    Cela n’a pas été compris. Essayez : {a}
    Ce qu’il sait faire
    Texte exact dans toutes les langues, jamais déformé par l’IA
    Reconnaît le sujet, l’ambiance et la couleur à partir de mots anglais
    10 arrière-plans, 20 illustrations et 6 mises en page
    Modifiez pas à pas avec vos mots, et revenez en arrière
    Tailles pour Facebook, LinkedIn, X, Instagram, stories et Pinterest
    Votre propre photo et logo
    Calques séparés à modifier dans un logiciel de dessin
    Arrière-plans IA par Nano Banana 3 de Google
  `),
  de: list(`
    Vorschaubild-Generator
    Erstelle das Bild, das beim Teilen deines Links erscheint. Kostenlos, auf diesem Computer.
    Hier steht dein Seitentitel
    Seitenadresse (optional)
    Von meiner Seite übernehmen
    Titel
    Beschreibung
    Name der Website
    Wie soll es aussehen?
    auf Englisch: calm, dark blue
    Größe
    Dein Foto
    Dein Logo
    Was soll sich ändern?
    auf Englisch: darker, bigger title, mountains
    Ändern
    Dunkler
    Heller
    Größerer Titel
    Text in der Mitte
    Ohne Illustration
    Neue Entwürfe
    Entwurf wählen
    Frühere Versionen
    PNG herunterladen
    Ebenen herunterladen (SVG)
    Mit Nano Banana 3 malen
    Google malt den Hintergrund. Der Titel, deine Wünsche und das geänderte Bild werden über Netlify an Google gesendet. Es gibt ein kleines Tageslimit.
    Nano Banana 3 malt…
    KI-Bilder heute übrig: {n}
    Das wurde nicht verstanden. Versuche: {a}
    Was es kann
    Exakter Text in jeder Sprache, nie von KI falsch geschrieben
    Erkennt Thema, Stimmung und Farbe aus englischen Wörtern
    10 Hintergründe, 20 Illustrationen und 6 Layouts
    Schritt für Schritt mit eigenen Worten ändern und zurückgehen
    Größen für Facebook, LinkedIn, X, Instagram, Storys und Pinterest
    Dein eigenes Foto und Logo
    Getrennte Ebenen zum Bearbeiten im Zeichenprogramm
    KI-Hintergründe von Googles Nano Banana 3
  `),
  pt: list(`
    Criador de imagens de partilha
    Crie a imagem que aparece quando o seu link é partilhado. Grátis, neste computador.
    O título da sua página fica aqui
    Endereço da página (opcional)
    Preencher a partir da minha página
    Título
    Descrição
    Nome do site
    Como deve ficar?
    em inglês: calm, dark blue
    Tamanho
    A sua foto
    O seu logótipo
    O que deve mudar?
    em inglês: darker, bigger title, mountains
    Mudar
    Mais escuro
    Mais claro
    Título maior
    Texto no meio
    Sem ilustração
    Novos designs
    Escolha um design
    Versões anteriores
    Baixar PNG
    Baixar camadas (SVG)
    Pintar com Nano Banana 3
    O Google pinta o fundo. O título, os seus pedidos e a imagem alterada são enviados ao Google através da Netlify. Há um pequeno limite diário.
    O Nano Banana 3 está a pintar…
    Imagens de IA restantes hoje: {n}
    Não foi entendido. Tente: {a}
    O que sabe fazer
    Texto exato em qualquer idioma, nunca escrito errado pela IA
    Reconhece o tema, o ambiente e a cor a partir de palavras em inglês
    10 fundos, 20 ilustrações e 6 layouts
    Mude passo a passo com as suas palavras e volte atrás
    Tamanhos para Facebook, LinkedIn, X, Instagram, stories e Pinterest
    A sua própria foto e logótipo
    Camadas separadas para editar num programa de desenho
    Fundos com IA do Nano Banana 3 da Google
  `),
  it: list(`
    Creatore di immagini per la condivisione
    Crea l’immagine che si vede quando il tuo link viene condiviso. Gratis, su questo computer.
    Qui va il titolo della tua pagina
    Indirizzo della pagina (facoltativo)
    Compila dalla mia pagina
    Titolo
    Descrizione
    Nome del sito
    Che aspetto deve avere?
    in inglese: calm, dark blue
    Dimensione
    La tua foto
    Il tuo logo
    Che cosa deve cambiare?
    in inglese: darker, bigger title, mountains
    Cambia
    Più scuro
    Più chiaro
    Titolo più grande
    Testo al centro
    Senza illustrazione
    Nuovi design
    Scegli un design
    Versioni precedenti
    Scarica PNG
    Scarica i livelli (SVG)
    Dipingi con Nano Banana 3
    Google dipinge lo sfondo. Il titolo, le tue richieste e l’immagine modificata vengono inviati a Google tramite Netlify. C’è un piccolo limite giornaliero.
    Nano Banana 3 sta dipingendo…
    Immagini IA rimaste oggi: {n}
    Non è stato capito. Prova: {a}
    Che cosa sa fare
    Testo esatto in ogni lingua, mai sbagliato dall’IA
    Riconosce tema, atmosfera e colore da parole in inglese
    10 sfondi, 20 illustrazioni e 6 layout
    Cambiala passo dopo passo con parole tue e torna indietro
    Dimensioni per Facebook, LinkedIn, X, Instagram, storie e Pinterest
    La tua foto e il tuo logo
    Livelli separati da modificare in un programma di disegno
    Sfondi IA con Nano Banana 3 di Google
  `),
  ru: list(`
    Создание картинок для ссылок
    Сделайте картинку, которую видят, когда делятся вашей ссылкой. Бесплатно, на этом компьютере.
    Здесь будет заголовок страницы
    Адрес страницы (необязательно)
    Заполнить с моей страницы
    Заголовок
    Описание
    Название сайта
    Как это должно выглядеть?
    по-английски: calm, dark blue
    Размер
    Ваше фото
    Ваш логотип
    Что изменить?
    по-английски: darker, bigger title, mountains
    Изменить
    Темнее
    Светлее
    Заголовок крупнее
    Текст по центру
    Без иллюстрации
    Новые варианты
    Выберите вариант
    Прошлые версии
    Скачать PNG
    Скачать слои (SVG)
    Нарисовать с Nano Banana 3
    Фон рисует Google. Заголовок, ваши пожелания и изменяемая картинка отправляются в Google через Netlify. Есть небольшой дневной лимит.
    Nano Banana 3 рисует…
    Осталось ИИ-картинок на сегодня: {n}
    Не удалось понять. Попробуйте: {a}
    Что он умеет
    Точный текст на любом языке, без ошибок ИИ
    Определяет тему, настроение и цвет по английским словам
    10 фонов, 20 иллюстраций и 6 макетов
    Меняйте шаг за шагом своими словами и возвращайтесь назад
    Размеры для Facebook, LinkedIn, X, Instagram, историй и Pinterest
    Ваше фото и логотип
    Отдельные слои для правки в графическом редакторе
    ИИ-фоны от Nano Banana 3 компании Google
  `),
  tr: list(`
    Paylaşım görseli oluşturucu
    Bağlantınız paylaşıldığında görünen görseli hazırlayın. Ücretsiz, bu bilgisayarda.
    Sayfa başlığınız buraya gelir
    Sayfa adresi (isteğe bağlı)
    Sayfamdan doldur
    Başlık
    Açıklama
    Site adı
    Nasıl görünsün?
    İngilizce: calm, dark blue
    Boyut
    Fotoğrafınız
    Logonuz
    Ne değişsin?
    İngilizce: darker, bigger title, mountains
    Değiştir
    Daha koyu
    Daha açık
    Daha büyük başlık
    Metin ortada
    Çizimsiz
    Yeni tasarımlar
    Bir tasarım seçin
    Önceki sürümler
    PNG indir
    Katmanları indir (SVG)
    Nano Banana 3 ile boya
    Arka planı Google boyar. Başlık, istekleriniz ve değiştirdiğiniz görsel Netlify üzerinden Google’a gönderilir. Küçük bir günlük sınır vardır.
    Nano Banana 3 boyuyor…
    Bugün kalan yapay zekâ görseli: {n}
    Bu anlaşılamadı. Şunu deneyin: {a}
    Neler yapabilir
    Her dilde tam doğru metin, yapay zekâ yazım hatası yok
    Konuyu, havayı ve rengi İngilizce sözcüklerden anlar
    10 arka plan, 20 çizim ve 6 düzen
    Kendi sözcüklerinizle adım adım değiştirin ve geri dönün
    Facebook, LinkedIn, X, Instagram, hikâye ve Pinterest boyutları
    Kendi fotoğrafınız ve logonuz
    Çizim programında düzenlenebilen ayrı katmanlar
    Google’ın Nano Banana 3 modeliyle yapay zekâ arka planları
  `),
  ar: list(`
    صانع صور المشاركة
    اصنع الصورة التي تظهر عند مشاركة رابطك. مجانًا وعلى هذا الحاسوب.
    عنوان صفحتك يظهر هنا
    عنوان الصفحة على الويب (اختياري)
    املأ من صفحتي
    العنوان
    الوصف
    اسم الموقع
    كيف تريد أن تبدو؟
    بالإنجليزية: calm, dark blue
    الحجم
    صورتك
    شعارك
    ما الذي تريد تغييره؟
    بالإنجليزية: darker, bigger title, mountains
    تغيير
    أغمق
    أفتح
    عنوان أكبر
    النص في الوسط
    بلا رسم
    تصاميم جديدة
    اختر تصميمًا
    النسخ السابقة
    تنزيل PNG
    تنزيل الطبقات (SVG)
    ارسم باستخدام Nano Banana 3
    ترسم Google الخلفية. يُرسل العنوان وطلباتك والصورة التي تغيّرها إلى Google عبر Netlify. يوجد حد يومي صغير.
    يرسم Nano Banana 3 الآن…
    صور الذكاء الاصطناعي المتبقية اليوم: {n}
    لم يُفهم ذلك. جرّب: {a}
    ما الذي يمكنه فعله
    نص دقيق بأي لغة، دون أخطاء من الذكاء الاصطناعي
    يتعرف على الموضوع والأجواء واللون من الكلمات الإنجليزية
    10 خلفيات و20 رسمًا و6 تخطيطات
    غيّرها خطوة بخطوة بكلماتك، وارجع متى شئت
    أحجام لفيسبوك ولينكدإن وX وإنستغرام والقصص وبينترست
    صورتك وشعارك
    طبقات منفصلة يمكنك تعديلها في برنامج رسم
    خلفيات بالذكاء الاصطناعي من Nano Banana 3 من Google
  `),
  ur: list(`
    شیئر تصویر بنانے والا
    وہ تصویر بنائیں جو آپ کا لنک شیئر ہونے پر نظر آتی ہے۔ مفت، اسی کمپیوٹر پر۔
    آپ کے صفحے کا عنوان یہاں آئے گا
    صفحے کا پتہ (اختیاری)
    میرے صفحے سے بھریں
    عنوان
    تفصیل
    سائٹ کا نام
    یہ کیسی نظر آنی چاہیے؟
    انگریزی میں: calm, dark blue
    سائز
    آپ کی تصویر
    آپ کا لوگو
    کیا بدلنا ہے؟
    انگریزی میں: darker, bigger title, mountains
    بدلیں
    زیادہ گہرا
    زیادہ ہلکا
    بڑا عنوان
    متن درمیان میں
    خاکے کے بغیر
    نئے ڈیزائن
    ایک ڈیزائن چنیں
    پچھلے ورژن
    PNG ڈاؤن لوڈ کریں
    پرتیں ڈاؤن لوڈ کریں (SVG)
    Nano Banana 3 سے بنائیں
    پس منظر Google بناتا ہے۔ عنوان، آپ کی خواہشات اور بدلی جانے والی تصویر Netlify کے ذریعے Google کو بھیجی جاتی ہیں۔ روزانہ کی ایک چھوٹی حد ہے۔
    Nano Banana 3 تصویر بنا رہا ہے…
    آج باقی AI تصویریں: {n}
    یہ سمجھ نہیں آیا۔ یہ آزمائیں: {a}
    یہ کیا کر سکتا ہے
    ہر زبان میں بالکل درست متن، AI کی املا کی غلطی کے بغیر
    انگریزی الفاظ سے موضوع، انداز اور رنگ پہچانتا ہے
    10 پس منظر، 20 خاکے اور 6 ترتیبیں
    اپنے الفاظ میں قدم بہ قدم بدلیں، اور واپس جائیں
    فیس بک، لنکڈ ان، X، انسٹاگرام، اسٹوری اور پنٹرسٹ کے سائز
    آپ کی اپنی تصویر اور لوگو
    الگ پرتیں جنہیں ڈرائنگ ایپ میں بدلا جا سکتا ہے
    Google کے Nano Banana 3 سے AI پس منظر
  `),
  hi: list(`
    शेयर तस्वीर बनाने वाला
    वह तस्वीर बनाएँ जो आपका लिंक शेयर होने पर दिखती है। मुफ़्त, इसी कंप्यूटर पर।
    आपके पेज का शीर्षक यहाँ आएगा
    पेज का पता (वैकल्पिक)
    मेरे पेज से भरें
    शीर्षक
    विवरण
    साइट का नाम
    यह कैसी दिखनी चाहिए?
    अंग्रेज़ी में: calm, dark blue
    आकार
    आपकी फ़ोटो
    आपका लोगो
    क्या बदलना है?
    अंग्रेज़ी में: darker, bigger title, mountains
    बदलें
    और गहरा
    और हल्का
    बड़ा शीर्षक
    टेक्स्ट बीच में
    बिना चित्र के
    नए डिज़ाइन
    एक डिज़ाइन चुनें
    पिछले संस्करण
    PNG डाउनलोड करें
    परतें डाउनलोड करें (SVG)
    Nano Banana 3 से बनाएँ
    पृष्ठभूमि Google बनाता है। शीर्षक, आपकी इच्छाएँ और बदली जाने वाली तस्वीर Netlify के ज़रिए Google को भेजी जाती हैं। रोज़ की एक छोटी सीमा है।
    Nano Banana 3 बना रहा है…
    आज बची AI तस्वीरें: {n}
    यह समझ नहीं आया। यह आज़माएँ: {a}
    यह क्या कर सकता है
    हर भाषा में बिल्कुल सही टेक्स्ट, AI की वर्तनी की ग़लती नहीं
    अंग्रेज़ी शब्दों से विषय, भाव और रंग पहचानता है
    10 पृष्ठभूमियाँ, 20 चित्र और 6 लेआउट
    अपने शब्दों में क़दम-दर-क़दम बदलें और वापस जाएँ
    Facebook, LinkedIn, X, Instagram, स्टोरी और Pinterest के आकार
    आपकी अपनी फ़ोटो और लोगो
    अलग परतें जिन्हें ड्रॉइंग ऐप में बदला जा सकता है
    Google के Nano Banana 3 से AI पृष्ठभूमि
  `),
  zh: list(`
    分享图片制作
    制作链接被分享时显示的图片。免费，在本机完成。
    这里是您的网页标题
    网页地址（可选）
    从我的网页填写
    标题
    描述
    网站名称
    希望是什么样子？
    用英文：calm, dark blue
    尺寸
    您的照片
    您的标志
    要改什么？
    用英文：darker, bigger title, mountains
    修改
    更深
    更浅
    更大的标题
    文字居中
    不要插图
    新的设计
    选择一个设计
    之前的版本
    下载 PNG
    下载图层（SVG）
    用 Nano Banana 3 绘制
    背景由 Google 绘制。标题、您的要求和要修改的图片会通过 Netlify 发送给 Google。每天有少量限额。
    Nano Banana 3 正在绘制…
    今天剩余的 AI 图片：{n}
    没有理解。请试试：{a}
    它能做什么
    任何语言的文字都准确，不会被 AI 写错
    从英文词语中识别主题、氛围和颜色
    10 种背景、20 种插图和 6 种布局
    用自己的话一步步修改，也能返回
    适合 Facebook、LinkedIn、X、Instagram、快拍和 Pinterest 的尺寸
    使用您自己的照片和标志
    分开的图层，可在绘图软件中编辑
    由 Google 的 Nano Banana 3 绘制的 AI 背景
  `),
  ja: list(`
    共有画像メーカー
    リンクが共有されたときに表示される画像を作ります。無料で、このコンピューター上で作成します。
    ここにページのタイトルが入ります
    ページのアドレス（任意）
    自分のページから入力
    タイトル
    説明
    サイト名
    どんな見た目にしますか？
    英語で：calm, dark blue
    サイズ
    写真
    ロゴ
    何を変えますか？
    英語で：darker, bigger title, mountains
    変更
    暗くする
    明るくする
    タイトルを大きく
    文字を中央に
    イラストなし
    新しいデザイン
    デザインを選ぶ
    以前のバージョン
    PNG をダウンロード
    レイヤーをダウンロード（SVG）
    Nano Banana 3 で描く
    背景は Google が描きます。タイトル、ご希望、変更する画像は Netlify 経由で Google に送信されます。1 日の上限があります。
    Nano Banana 3 が描いています…
    今日の残り AI 画像：{n}
    理解できませんでした。例：{a}
    できること
    どの言語でも正確な文字。AI による誤字はありません
    英語の言葉から話題、雰囲気、色を読み取ります
    10 種類の背景、20 種類のイラスト、6 種類のレイアウト
    自分の言葉で少しずつ変更でき、元にも戻せます
    Facebook、LinkedIn、X、Instagram、ストーリー、Pinterest のサイズ
    自分の写真とロゴ
    描画ソフトで編集できる別々のレイヤー
    Google の Nano Banana 3 による AI 背景
  `),
  ko: list(`
    공유 이미지 만들기
    링크를 공유할 때 보이는 이미지를 만드세요. 무료이며 이 컴퓨터에서 만들어집니다.
    여기에 페이지 제목이 들어갑니다
    페이지 주소(선택 사항)
    내 페이지에서 채우기
    제목
    설명
    사이트 이름
    어떤 모습이면 좋을까요?
    영어로: calm, dark blue
    크기
    내 사진
    내 로고
    무엇을 바꿀까요?
    영어로: darker, bigger title, mountains
    바꾸기
    더 어둡게
    더 밝게
    제목 크게
    글자를 가운데로
    그림 없이
    새 디자인
    디자인 고르기
    이전 버전
    PNG 다운로드
    레이어 다운로드(SVG)
    Nano Banana 3로 그리기
    배경은 Google이 그립니다. 제목, 요청, 바꾸는 이미지가 Netlify를 통해 Google로 전송됩니다. 하루 사용 한도가 있습니다.
    Nano Banana 3가 그리는 중…
    오늘 남은 AI 이미지: {n}
    이해하지 못했습니다. 이렇게 해보세요: {a}
    할 수 있는 일
    어떤 언어든 정확한 글자, AI 오타 없음
    영어 단어에서 주제, 분위기, 색을 읽습니다
    배경 10가지, 그림 20가지, 레이아웃 6가지
    내 말로 하나씩 바꾸고 되돌릴 수 있습니다
    Facebook, LinkedIn, X, Instagram, 스토리, Pinterest 크기
    내 사진과 로고
    그리기 앱에서 편집할 수 있는 분리된 레이어
    Google Nano Banana 3의 AI 배경
  `),
};
