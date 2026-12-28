/* Strings for the "copy the report for an AI agent" section, keyed by language. */

export const AI_EN = {
  'ai.title': 'Fix it with your AI agent',
  'ai.lead': 'Your report is written and ready to paste. Choose your agent to copy it.',
  'ai.problems': 'Problems only',
  'ai.full': 'Full report',
  'ai.copy': 'Copy report',
  'ai.copied': 'Copied. Paste it into {a}.',
  'ai.failed': 'Could not copy. The text below is selected: copy it from there.',
  'ai.note': 'The report goes to your clipboard only. Sightline sends nothing to these apps.',
};

export type AiKey = keyof typeof AI_EN;

export const AI: Record<string, Partial<Record<AiKey, string>>> = {
  es: { 'ai.title': 'Corrígelo con tu agente de IA', 'ai.lead': 'Tu informe está listo para pegar. Elige tu agente para copiarlo.', 'ai.problems': 'Solo problemas', 'ai.full': 'Informe completo', 'ai.copy': 'Copiar informe', 'ai.copied': 'Copiado. Pégalo en {a}.', 'ai.failed': 'No se pudo copiar. El texto de abajo está seleccionado: cópialo desde ahí.', 'ai.note': 'El informe solo va a tu portapapeles. Sightline no envía nada a estas apps.' },
  fr: { 'ai.title': 'Corrigez avec votre agent IA', 'ai.lead': 'Votre rapport est prêt à coller. Choisissez votre agent pour le copier.', 'ai.problems': 'Problèmes seulement', 'ai.full': 'Rapport complet', 'ai.copy': 'Copier le rapport', 'ai.copied': 'Copié. Collez-le dans {a}.', 'ai.failed': 'Copie impossible. Le texte ci-dessous est sélectionné : copiez-le.', 'ai.note': 'Le rapport va seulement dans votre presse-papiers. Sightline n’envoie rien à ces apps.' },
  de: { 'ai.title': 'Mit deinem KI-Agenten beheben', 'ai.lead': 'Dein Bericht ist fertig zum Einfügen. Wähle deinen Agenten, um ihn zu kopieren.', 'ai.problems': 'Nur Probleme', 'ai.full': 'Ganzer Bericht', 'ai.copy': 'Bericht kopieren', 'ai.copied': 'Kopiert. Füge ihn in {a} ein.', 'ai.failed': 'Kopieren nicht möglich. Der Text unten ist markiert: Kopiere ihn dort.', 'ai.note': 'Der Bericht landet nur in deiner Zwischenablage. Sightline sendet nichts an diese Apps.' },
  pt: { 'ai.title': 'Corrija com seu agente de IA', 'ai.lead': 'Seu relatório está pronto para colar. Escolha seu agente para copiá-lo.', 'ai.problems': 'Só problemas', 'ai.full': 'Relatório completo', 'ai.copy': 'Copiar relatório', 'ai.copied': 'Copiado. Cole no {a}.', 'ai.failed': 'Não foi possível copiar. O texto abaixo está selecionado: copie de lá.', 'ai.note': 'O relatório vai apenas para a área de transferência. O Sightline não envia nada a esses apps.' },
  it: { 'ai.title': 'Risolvi con il tuo agente IA', 'ai.lead': 'Il report è pronto da incollare. Scegli il tuo agente per copiarlo.', 'ai.problems': 'Solo problemi', 'ai.full': 'Report completo', 'ai.copy': 'Copia report', 'ai.copied': 'Copiato. Incollalo in {a}.', 'ai.failed': 'Copia non riuscita. Il testo qui sotto è selezionato: copialo da lì.', 'ai.note': 'Il report va solo negli appunti. Sightline non invia nulla a queste app.' },
  ru: { 'ai.title': 'Исправьте с помощью ИИ-агента', 'ai.lead': 'Отчёт готов к вставке. Выберите агента, чтобы скопировать.', 'ai.problems': 'Только проблемы', 'ai.full': 'Полный отчёт', 'ai.copy': 'Скопировать отчёт', 'ai.copied': 'Скопировано. Вставьте в {a}.', 'ai.failed': 'Не удалось скопировать. Текст ниже выделен: скопируйте его.', 'ai.note': 'Отчёт попадает только в буфер обмена. Sightline ничего не отправляет этим приложениям.' },
  tr: { 'ai.title': 'Yapay zekâ aracınızla düzeltin', 'ai.lead': 'Raporunuz yapıştırmaya hazır. Kopyalamak için aracınızı seçin.', 'ai.problems': 'Yalnızca sorunlar', 'ai.full': 'Tam rapor', 'ai.copy': 'Raporu kopyala', 'ai.copied': 'Kopyalandı. {a} içine yapıştırın.', 'ai.failed': 'Kopyalanamadı. Aşağıdaki metin seçili: oradan kopyalayın.', 'ai.note': 'Rapor yalnızca panonuza gider. Sightline bu uygulamalara hiçbir şey göndermez.' },
  ar: { 'ai.title': 'أصلحها مع وكيل الذكاء الاصطناعي', 'ai.lead': 'تقريرك جاهز للّصق. اختر وكيلك لنسخه.', 'ai.problems': 'المشكلات فقط', 'ai.full': 'التقرير الكامل', 'ai.copy': 'نسخ التقرير', 'ai.copied': 'تم النسخ. الصقه في {a}.', 'ai.failed': 'تعذّر النسخ. النص أدناه محدد: انسخه من هناك.', 'ai.note': 'يُنسخ التقرير إلى الحافظة فقط. لا يرسل Sightline أي شيء إلى هذه التطبيقات.' },
  ur: { 'ai.title': 'اپنے AI ایجنٹ سے ٹھیک کریں', 'ai.lead': 'آپ کی رپورٹ پیسٹ کرنے کے لیے تیار ہے۔ کاپی کرنے کے لیے اپنا ایجنٹ منتخب کریں۔', 'ai.problems': 'صرف مسائل', 'ai.full': 'مکمل رپورٹ', 'ai.copy': 'رپورٹ کاپی کریں', 'ai.copied': 'کاپی ہو گئی۔ اسے {a} میں پیسٹ کریں۔', 'ai.failed': 'کاپی نہیں ہو سکی۔ نیچے کا متن منتخب ہے: وہاں سے کاپی کریں۔', 'ai.note': 'رپورٹ صرف آپ کے کلپ بورڈ پر جاتی ہے۔ Sightline ان ایپس کو کچھ نہیں بھیجتا۔' },
  hi: { 'ai.title': 'अपने AI एजेंट से ठीक करें', 'ai.lead': 'आपकी रिपोर्ट पेस्ट करने के लिए तैयार है। कॉपी करने के लिए अपना एजेंट चुनें।', 'ai.problems': 'केवल समस्याएँ', 'ai.full': 'पूरी रिपोर्ट', 'ai.copy': 'रिपोर्ट कॉपी करें', 'ai.copied': 'कॉपी हो गई। इसे {a} में पेस्ट करें।', 'ai.failed': 'कॉपी नहीं हो सकी। नीचे का टेक्स्ट चुना हुआ है: वहाँ से कॉपी करें।', 'ai.note': 'रिपोर्ट केवल आपके क्लिपबोर्ड पर जाती है। Sightline इन ऐप्स को कुछ नहीं भेजता।' },
  zh: { 'ai.title': '用你的 AI 助手修复', 'ai.lead': '报告已可直接粘贴。选择你的助手即可复制。', 'ai.problems': '仅问题', 'ai.full': '完整报告', 'ai.copy': '复制报告', 'ai.copied': '已复制。请粘贴到 {a}。', 'ai.failed': '无法复制。下方文字已选中，请从那里复制。', 'ai.note': '报告只会进入你的剪贴板。Sightline 不会向这些应用发送任何内容。' },
  ja: { 'ai.title': 'AI エージェントで修正', 'ai.lead': 'レポートは貼り付けるだけです。エージェントを選ぶとコピーされます。', 'ai.problems': '問題のみ', 'ai.full': '完全なレポート', 'ai.copy': 'レポートをコピー', 'ai.copied': 'コピーしました。{a} に貼り付けてください。', 'ai.failed': 'コピーできませんでした。下の選択された文章をコピーしてください。', 'ai.note': 'レポートはクリップボードに入るだけです。Sightline はこれらのアプリに何も送信しません。' },
  ko: { 'ai.title': 'AI 에이전트로 수정하기', 'ai.lead': '보고서를 바로 붙여넣을 수 있습니다. 에이전트를 선택하면 복사됩니다.', 'ai.problems': '문제만', 'ai.full': '전체 보고서', 'ai.copy': '보고서 복사', 'ai.copied': '복사했습니다. {a}에 붙여넣으세요.', 'ai.failed': '복사하지 못했습니다. 아래에 선택된 텍스트를 복사하세요.', 'ai.note': '보고서는 클립보드에만 저장됩니다. Sightline은 이 앱들에 아무것도 보내지 않습니다.' },
};
