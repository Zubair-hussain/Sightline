/* Strings for the localhost checker, keyed by language. */

export const LOCAL_EN = {
  'lc.title': 'Localhost checker',
  'lc.lead': 'See your link previews, and what search engines, AI and social bots read, before you deploy.',
  'lc.run': 'Check localhost',
  'lc.site': 'Your public address (optional)',
  'lc.running': 'Running on this computer',
  'lc.none': 'No running site found. Start your dev server or type its address.',
  'lc.good': 'Ready to deploy',
  'lc.bots': 'What each bot gets',
  'lc.search': 'Search engines',
  'lc.ai': 'AI assistants',
  'lc.share': 'Link previews',
  'lc.allowed': 'Reads the page',
  'lc.blocked': 'Blocked by robots.txt',
  'lc.line': 'line {a}',
  'lc.noindex': 'Hidden from search (noindex)',
  'lc.noAnswer': 'No answer',
  'lc.addresses': 'Addresses bots read',
  'lc.noRobots': 'There is no working robots.txt.',
};

type LocalKey = keyof typeof LOCAL_EN;
const KEYS = Object.keys(LOCAL_EN) as LocalKey[];
/** One line per string, in the order of LOCAL_EN above. */
const list = (lines: string): Record<LocalKey, string> => {
  const values = lines.trim().split('\n').map((x) => x.trim());
  return Object.fromEntries(KEYS.map((k, i) => [k, values[i]])) as Record<LocalKey, string>;
};

export const LOCAL: Record<string, Record<LocalKey, string>> = {
  es: list(`
    Comprobador de localhost
    Mira las vistas previas de tus enlaces y lo que leen buscadores, IA y redes sociales antes de publicar.
    Comprobar localhost
    Tu dirección pública (opcional)
    En marcha en este ordenador
    No se encontró ningún sitio en marcha. Inicia tu servidor de desarrollo o escribe su dirección.
    Listo para publicar
    Lo que recibe cada bot
    Buscadores
    Asistentes de IA
    Vistas previas de enlaces
    Lee la página
    Bloqueado por robots.txt
    línea {a}
    Oculta en los buscadores (noindex)
    Sin respuesta
    Direcciones que leen los bots
    No hay un robots.txt que funcione.
  `),
  fr: list(`
    Vérificateur localhost
    Voyez les aperçus de vos liens et ce que lisent les moteurs, l’IA et les réseaux sociaux avant la mise en ligne.
    Vérifier localhost
    Votre adresse publique (facultatif)
    En cours sur cet ordinateur
    Aucun site en cours trouvé. Lancez votre serveur de développement ou saisissez son adresse.
    Prêt pour la mise en ligne
    Ce que reçoit chaque robot
    Moteurs de recherche
    Assistants IA
    Aperçus de liens
    Lit la page
    Bloqué par robots.txt
    ligne {a}
    Masquée dans la recherche (noindex)
    Pas de réponse
    Adresses lues par les robots
    Aucun robots.txt valide.
  `),
  de: list(`
    Localhost-Prüfung
    Sieh vor dem Veröffentlichen deine Linkvorschauen und was Suchmaschinen, KI und soziale Netzwerke lesen.
    Localhost prüfen
    Deine öffentliche Adresse (optional)
    Läuft auf diesem Computer
    Keine laufende Website gefunden. Starte deinen Entwicklungsserver oder gib die Adresse ein.
    Bereit zum Veröffentlichen
    Was jeder Bot bekommt
    Suchmaschinen
    KI-Assistenten
    Linkvorschauen
    Liest die Seite
    Durch robots.txt gesperrt
    Zeile {a}
    In der Suche verborgen (noindex)
    Keine Antwort
    Adressen, die Bots lesen
    Es gibt keine funktionierende robots.txt.
  `),
  pt: list(`
    Verificador de localhost
    Veja as prévias dos seus links e o que buscadores, IA e redes sociais leem antes de publicar.
    Verificar localhost
    Seu endereço público (opcional)
    Em execução neste computador
    Nenhum site em execução. Inicie seu servidor de desenvolvimento ou digite o endereço.
    Pronto para publicar
    O que cada robô recebe
    Buscadores
    Assistentes de IA
    Prévias de links
    Lê a página
    Bloqueado pelo robots.txt
    linha {a}
    Oculta na busca (noindex)
    Sem resposta
    Endereços que os robôs leem
    Não há um robots.txt que funcione.
  `),
  it: list(`
    Controllo localhost
    Guarda le anteprime dei link e cosa leggono motori di ricerca, IA e social prima di pubblicare.
    Controlla localhost
    Il tuo indirizzo pubblico (facoltativo)
    In esecuzione su questo computer
    Nessun sito in esecuzione. Avvia il server di sviluppo o scrivi il suo indirizzo.
    Pronto per la pubblicazione
    Cosa riceve ogni bot
    Motori di ricerca
    Assistenti IA
    Anteprime dei link
    Legge la pagina
    Bloccato da robots.txt
    riga {a}
    Nascosta dalla ricerca (noindex)
    Nessuna risposta
    Indirizzi letti dai bot
    Non c’è un robots.txt funzionante.
  `),
  ru: list(`
    Проверка localhost
    Посмотрите превью ссылок и то, что читают поисковики, ИИ и соцсети, до публикации сайта.
    Проверить localhost
    Ваш публичный адрес (необязательно)
    Запущено на этом компьютере
    Запущенный сайт не найден. Запустите сервер разработки или введите его адрес.
    Готово к публикации
    Что получает каждый бот
    Поисковые системы
    ИИ-ассистенты
    Превью ссылок
    Читает страницу
    Заблокирован в robots.txt
    строка {a}
    Скрыта из поиска (noindex)
    Нет ответа
    Адреса, которые читают боты
    Рабочего robots.txt нет.
  `),
  tr: list(`
    Localhost denetleyicisi
    Yayına almadan önce bağlantı önizlemelerini ve arama motorları, yapay zekâ ile sosyal ağların ne okuduğunu gör.
    Localhost’u denetle
    Herkese açık adresin (isteğe bağlı)
    Bu bilgisayarda çalışıyor
    Çalışan site bulunamadı. Geliştirme sunucunu başlat veya adresini yaz.
    Yayına hazır
    Her botun aldığı
    Arama motorları
    Yapay zekâ asistanları
    Bağlantı önizlemeleri
    Sayfayı okuyor
    robots.txt engelliyor
    satır {a}
    Aramada gizli (noindex)
    Yanıt yok
    Botların okuduğu adresler
    Çalışan bir robots.txt yok.
  `),
  ar: list(`
    فاحص localhost
    شاهد معاينات روابطك وما تقرؤه محركات البحث والذكاء الاصطناعي والشبكات الاجتماعية قبل النشر.
    افحص localhost
    عنوانك العام (اختياري)
    يعمل على هذا الحاسوب
    لم يُعثر على موقع يعمل. شغّل خادم التطوير أو اكتب عنوانه.
    جاهز للنشر
    ما يحصل عليه كل روبوت
    محركات البحث
    مساعدو الذكاء الاصطناعي
    معاينات الروابط
    يقرأ الصفحة
    محظور في robots.txt
    السطر {a}
    مخفية عن البحث (noindex)
    لا توجد استجابة
    العناوين التي تقرؤها الروبوتات
    لا يوجد ملف robots.txt يعمل.
  `),
  ur: list(`
    لوکل ہوسٹ چیکر
    سائٹ آن لائن کرنے سے پہلے دیکھیں کہ آپ کے لنک کا پیش منظر کیسا ہے اور سرچ انجن، AI اور سوشل بوٹس کیا پڑھتے ہیں۔
    لوکل ہوسٹ چیک کریں
    آپ کا عوامی پتہ (اختیاری)
    اس کمپیوٹر پر چل رہی ہیں
    کوئی چلتی ہوئی سائٹ نہیں ملی۔ اپنا ڈیو سرور چلائیں یا اس کا پتہ لکھیں۔
    آن لائن کرنے کے لیے تیار
    ہر بوٹ کو کیا ملتا ہے
    سرچ انجن
    AI اسسٹنٹ
    لنک کے پیش منظر
    صفحہ پڑھتا ہے
    robots.txt نے روکا ہوا ہے
    سطر {a}
    سرچ سے چھپا ہوا (noindex)
    کوئی جواب نہیں
    وہ پتے جو بوٹس پڑھتے ہیں
    کوئی درست robots.txt موجود نہیں۔
  `),
  hi: list(`
    लोकलहोस्ट चेकर
    साइट ऑनलाइन करने से पहले देखें कि आपके लिंक का प्रीव्यू कैसा है और सर्च इंजन, AI और सोशल बॉट क्या पढ़ते हैं।
    लोकलहोस्ट जाँचें
    आपका सार्वजनिक पता (वैकल्पिक)
    इस कंप्यूटर पर चल रही हैं
    कोई चलती हुई साइट नहीं मिली। अपना डेव सर्वर चलाएँ या उसका पता लिखें।
    ऑनलाइन करने के लिए तैयार
    हर बॉट को क्या मिलता है
    सर्च इंजन
    AI असिस्टेंट
    लिंक प्रीव्यू
    पेज पढ़ता है
    robots.txt ने रोका है
    पंक्ति {a}
    सर्च से छिपा हुआ (noindex)
    कोई जवाब नहीं
    वे पते जो बॉट पढ़ते हैं
    कोई सही robots.txt नहीं है।
  `),
  zh: list(`
    Localhost 检查器
    在部署之前，查看链接预览以及搜索引擎、AI 和社交机器人读到的内容。
    检查 localhost
    您的公开网址（可选）
    正在这台电脑上运行
    没有找到正在运行的网站。请启动开发服务器或输入其地址。
    可以部署了
    每个机器人得到的内容
    搜索引擎
    AI 助手
    链接预览
    可以读取页面
    被 robots.txt 阻止
    第 {a} 行
    在搜索中隐藏（noindex）
    没有响应
    机器人读取的网址
    没有可用的 robots.txt。
  `),
  ja: list(`
    Localhost チェッカー
    公開する前に、リンクのプレビューと、検索エンジン・AI・SNS のボットが読む内容を確認できます。
    localhost をチェック
    公開アドレス（任意）
    このコンピューターで実行中
    実行中のサイトが見つかりません。開発サーバーを起動するか、アドレスを入力してください。
    公開の準備ができました
    各ボットが受け取る内容
    検索エンジン
    AI アシスタント
    リンクのプレビュー
    ページを読めます
    robots.txt でブロック
    {a} 行目
    検索に表示されません（noindex）
    応答なし
    ボットが読むアドレス
    有効な robots.txt がありません。
  `),
  ko: list(`
    로컬호스트 검사기
    배포하기 전에 링크 미리보기와 검색 엔진, AI, 소셜 봇이 읽는 내용을 확인하세요.
    로컬호스트 검사
    공개 주소(선택 사항)
    이 컴퓨터에서 실행 중
    실행 중인 사이트가 없습니다. 개발 서버를 시작하거나 주소를 입력하세요.
    배포 준비 완료
    각 봇이 받는 내용
    검색 엔진
    AI 어시스턴트
    링크 미리보기
    페이지를 읽음
    robots.txt에서 차단됨
    {a}번째 줄
    검색에서 숨겨짐(noindex)
    응답 없음
    봇이 읽는 주소
    작동하는 robots.txt가 없습니다.
  `),
};
