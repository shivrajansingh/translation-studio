// Offline sample data used by Translation Studio's built-in demo mode.
// When the local server / Ollama model is unavailable, the app translates
// phrases from DEMO_PHRASES and words from DEMO_GLOSSARY entirely in the browser.
//
// Adding a language: add its base code to DEMO_LANGUAGES, then add a
// translation for that code to every entry in DEMO_PHRASES and DEMO_GLOSSARY.
// `npm test` verifies that every entry covers every demo language.

export const DEMO_LANGUAGES = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  hi: 'Hindi',
  pt: 'Portuguese',
  it: 'Italian',
  ja: 'Japanese',
  zh: 'Simplified Chinese'
};

export const DEMO_PHRASES = [
  {
    id: 'hello-how-are-you',
    category: 'greetings',
    example: true,
    translations: {
      en: 'Hello, how are you?',
      es: 'Hola, ¿cómo estás?',
      fr: 'Bonjour, comment allez-vous ?',
      de: 'Hallo, wie geht es Ihnen?',
      hi: 'नमस्ते, आप कैसे हैं?',
      pt: 'Olá, como você está?',
      it: 'Ciao, come stai?',
      ja: 'こんにちは、お元気ですか？',
      zh: '你好，你好吗？'
    }
  },
  {
    id: 'good-morning-nice-to-meet-you',
    category: 'greetings',
    translations: {
      en: 'Good morning, nice to meet you.',
      es: 'Buenos días, mucho gusto en conocerte.',
      fr: 'Bonjour, ravi de vous rencontrer.',
      de: 'Guten Morgen, schön, Sie kennenzulernen.',
      hi: 'सुप्रभात, आपसे मिलकर अच्छा लगा।',
      pt: 'Bom dia, prazer em conhecê-lo.',
      it: 'Buongiorno, piacere di conoscerti.',
      ja: 'おはようございます、はじめまして。',
      zh: '早上好，很高兴认识你。'
    }
  },
  {
    id: 'thank-you-very-much',
    category: 'courtesy',
    example: true,
    translations: {
      en: 'Thank you very much for your help.',
      es: 'Muchas gracias por su ayuda.',
      fr: 'Merci beaucoup pour votre aide.',
      de: 'Vielen Dank für Ihre Hilfe.',
      hi: 'आपकी मदद के लिए बहुत धन्यवाद।',
      pt: 'Muito obrigado pela sua ajuda.',
      it: 'Grazie mille per il tuo aiuto.',
      ja: 'ご協力いただき、ありがとうございます。',
      zh: '非常感谢你的帮助。'
    }
  },
  {
    id: 'you-are-welcome',
    category: 'courtesy',
    translations: {
      en: "You're welcome. Have a nice day!",
      es: 'De nada. ¡Que tengas un buen día!',
      fr: 'Je vous en prie. Bonne journée !',
      de: 'Gern geschehen. Einen schönen Tag noch!',
      hi: 'कोई बात नहीं। आपका दिन शुभ हो!',
      pt: 'De nada. Tenha um bom dia!',
      it: 'Prego. Buona giornata!',
      ja: 'どういたしまして。良い一日を！',
      zh: '不客气。祝你今天愉快！'
    }
  },
  {
    id: 'where-is-the-train-station',
    category: 'travel',
    example: true,
    translations: {
      en: 'Where is the train station?',
      es: '¿Dónde está la estación de tren?',
      fr: 'Où est la gare ?',
      de: 'Wo ist der Bahnhof?',
      hi: 'रेलवे स्टेशन कहाँ है?',
      pt: 'Onde fica a estação de trem?',
      it: "Dov'è la stazione ferroviaria?",
      ja: '駅はどこですか？',
      zh: '火车站在哪里？'
    }
  },
  {
    id: 'how-much-does-this-ticket-cost',
    category: 'travel',
    translations: {
      en: 'How much does this ticket cost?',
      es: '¿Cuánto cuesta este billete?',
      fr: 'Combien coûte ce billet ?',
      de: 'Wie viel kostet dieses Ticket?',
      hi: 'इस टिकट की कीमत कितनी है?',
      pt: 'Quanto custa este bilhete?',
      it: 'Quanto costa questo biglietto?',
      ja: 'この切符はいくらですか？',
      zh: '这张票多少钱？'
    }
  },
  {
    id: 'cup-of-coffee',
    category: 'everyday',
    example: true,
    translations: {
      en: 'I would like a cup of coffee, please.',
      es: 'Quisiera una taza de café, por favor.',
      fr: "Je voudrais une tasse de café, s'il vous plaît.",
      de: 'Ich hätte gern eine Tasse Kaffee, bitte.',
      hi: 'कृपया मुझे एक कप कॉफ़ी चाहिए।',
      pt: 'Eu gostaria de uma xícara de café, por favor.',
      it: 'Vorrei una tazza di caffè, per favore.',
      ja: 'コーヒーを一杯お願いします。',
      zh: '请给我一杯咖啡。'
    }
  },
  {
    id: 'beautiful-weather-today',
    category: 'everyday',
    translations: {
      en: 'The weather is beautiful today.',
      es: 'Hoy hace muy buen tiempo.',
      fr: "Il fait très beau aujourd'hui.",
      de: 'Das Wetter ist heute wunderschön.',
      hi: 'आज मौसम बहुत सुंदर है।',
      pt: 'O tempo está lindo hoje.',
      it: 'Oggi il tempo è bellissimo.',
      ja: '今日はとてもいい天気ですね。',
      zh: '今天天气很好。'
    }
  },
  {
    id: 'learning-a-new-language',
    category: 'everyday',
    translations: {
      en: 'I am learning a new language.',
      es: 'Estoy aprendiendo un nuevo idioma.',
      fr: "J'apprends une nouvelle langue.",
      de: 'Ich lerne eine neue Sprache.',
      hi: 'मैं एक नई भाषा सीख रहा हूँ।',
      pt: 'Estou aprendendo um novo idioma.',
      it: 'Sto imparando una nuova lingua.',
      ja: '私は新しい言語を学んでいます。',
      zh: '我正在学习一门新语言。'
    }
  },
  {
    id: 'send-the-report-by-friday',
    category: 'business',
    translations: {
      en: 'Please send me the report by Friday.',
      es: 'Por favor, envíeme el informe antes del viernes.',
      fr: "Veuillez m'envoyer le rapport avant vendredi.",
      de: 'Bitte senden Sie mir den Bericht bis Freitag.',
      hi: 'कृपया शुक्रवार तक मुझे रिपोर्ट भेजें।',
      pt: 'Por favor, envie-me o relatório até sexta-feira.',
      it: 'Per favore, mandami il rapporto entro venerdì.',
      ja: '金曜日までに報告書を送ってください。',
      zh: '请在周五前把报告发给我。'
    }
  },
  {
    id: 'meeting-starts-at-nine',
    category: 'business',
    translations: {
      en: 'The meeting starts at nine in the morning.',
      es: 'La reunión empieza a las nueve de la mañana.',
      fr: 'La réunion commence à neuf heures du matin.',
      de: 'Die Besprechung beginnt um neun Uhr morgens.',
      hi: 'बैठक सुबह नौ बजे शुरू होती है।',
      pt: 'A reunião começa às nove da manhã.',
      it: 'La riunione inizia alle nove del mattino.',
      ja: '会議は午前九時に始まります。',
      zh: '会议早上九点开始。'
    }
  },
  {
    id: 'speak-more-slowly',
    category: 'conversation',
    translations: {
      en: 'Could you please speak more slowly?',
      es: '¿Podría hablar más despacio, por favor?',
      fr: "Pourriez-vous parler plus lentement, s'il vous plaît ?",
      de: 'Könnten Sie bitte langsamer sprechen?',
      hi: 'क्या आप कृपया थोड़ा धीरे बोल सकते हैं?',
      pt: 'Você poderia falar mais devagar, por favor?',
      it: 'Potrebbe parlare più lentamente, per favore?',
      ja: 'もう少しゆっくり話していただけますか？',
      zh: '请你说慢一点好吗？'
    }
  },
  {
    id: 'do-not-understand-repeat',
    category: 'conversation',
    translations: {
      en: "I don't understand. Can you repeat that?",
      es: 'No entiendo. ¿Puede repetirlo?',
      fr: 'Je ne comprends pas. Pouvez-vous répéter ?',
      de: 'Ich verstehe nicht. Können Sie das wiederholen?',
      hi: 'मैं समझा नहीं। क्या आप इसे दोहरा सकते हैं?',
      pt: 'Eu não entendi. Pode repetir?',
      it: 'Non capisco. Può ripetere?',
      ja: 'わかりません。もう一度言っていただけますか？',
      zh: '我不明白。你能再说一遍吗？'
    }
  },
  {
    id: 'nearest-hospital',
    category: 'travel',
    translations: {
      en: 'Where is the nearest hospital?',
      es: '¿Dónde está el hospital más cercano?',
      fr: "Où est l'hôpital le plus proche ?",
      de: 'Wo ist das nächste Krankenhaus?',
      hi: 'सबसे नज़दीकी अस्पताल कहाँ है?',
      pt: 'Onde fica o hospital mais próximo?',
      it: "Dov'è l'ospedale più vicino?",
      ja: '一番近い病院はどこですか？',
      zh: '最近的医院在哪里？'
    }
  },
  {
    id: 'good-night-sleep-well',
    category: 'greetings',
    translations: {
      en: 'Good night, sleep well.',
      es: 'Buenas noches, que duermas bien.',
      fr: 'Bonne nuit, dormez bien.',
      de: 'Gute Nacht, schlaf gut.',
      hi: 'शुभ रात्रि, अच्छी नींद लें।',
      pt: 'Boa noite, durma bem.',
      it: 'Buonanotte, dormi bene.',
      ja: 'おやすみなさい、よく眠ってください。',
      zh: '晚安，祝你睡个好觉。'
    }
  },
  {
    id: 'happy-birthday',
    category: 'greetings',
    translations: {
      en: 'Happy birthday! Best wishes to you.',
      es: '¡Feliz cumpleaños! Mis mejores deseos para ti.',
      fr: 'Joyeux anniversaire ! Tous mes meilleurs vœux.',
      de: 'Alles Gute zum Geburtstag! Die besten Wünsche für dich.',
      hi: 'जन्मदिन की हार्दिक शुभकामनाएँ! आपके लिए ढेरों शुभकामनाएँ।',
      pt: 'Feliz aniversário! Muitas felicidades para você.',
      it: 'Buon compleanno! I migliori auguri a te.',
      ja: 'お誕生日おめでとうございます！幸せを願っています。',
      zh: '生日快乐！祝你一切顺利。'
    }
  }
];

export const DEMO_GLOSSARY = [
  {
    en: 'thank you',
    es: 'gracias',
    fr: 'merci',
    de: 'danke',
    hi: 'धन्यवाद',
    pt: 'obrigado',
    it: 'grazie',
    ja: 'ありがとう',
    zh: '谢谢'
  },
  {
    en: "you're welcome",
    es: 'de nada',
    fr: 'je vous en prie',
    de: 'gern geschehen',
    hi: 'कोई बात नहीं',
    pt: 'de nada',
    it: 'prego',
    ja: 'どういたしまして',
    zh: '不客气'
  },
  {
    en: 'how are you',
    es: '¿cómo estás?',
    fr: 'comment allez-vous ?',
    de: 'wie geht es Ihnen?',
    hi: 'आप कैसे हैं?',
    pt: 'como você está?',
    it: 'come stai?',
    ja: 'お元気ですか？',
    zh: '你好吗？'
  },
  {
    en: 'good morning',
    es: 'buenos días',
    fr: 'bonjour',
    de: 'guten Morgen',
    hi: 'सुप्रभात',
    pt: 'bom dia',
    it: 'buongiorno',
    ja: 'おはようございます',
    zh: '早上好'
  },
  {
    en: 'good night',
    es: 'buenas noches',
    fr: 'bonne nuit',
    de: 'gute Nacht',
    hi: 'शुभ रात्रि',
    pt: 'boa noite',
    it: 'buonanotte',
    ja: 'おやすみなさい',
    zh: '晚安'
  },
  {
    en: 'excuse me',
    es: 'disculpe',
    fr: 'excusez-moi',
    de: 'entschuldigen Sie',
    hi: 'माफ़ कीजिए',
    pt: 'com licença',
    it: 'mi scusi',
    ja: 'すみません',
    zh: '打扰一下'
  },
  {
    en: 'hello',
    es: 'hola',
    fr: 'bonjour',
    de: 'hallo',
    hi: 'नमस्ते',
    pt: 'olá',
    it: 'ciao',
    ja: 'こんにちは',
    zh: '你好'
  },
  {
    en: 'goodbye',
    es: 'adiós',
    fr: 'au revoir',
    de: 'auf Wiedersehen',
    hi: 'अलविदा',
    pt: 'tchau',
    it: 'arrivederci',
    ja: 'さようなら',
    zh: '再见'
  },
  {
    en: 'please',
    es: 'por favor',
    fr: 's’il vous plaît',
    de: 'bitte',
    hi: 'कृपया',
    pt: 'por favor',
    it: 'per favore',
    ja: 'お願いします',
    zh: '请'
  },
  {
    en: 'sorry',
    es: 'lo siento',
    fr: 'désolé',
    de: 'Entschuldigung',
    hi: 'माफ़ करना',
    pt: 'desculpe',
    it: 'scusa',
    ja: 'ごめんなさい',
    zh: '对不起'
  },
  {
    en: 'yes',
    es: 'sí',
    fr: 'oui',
    de: 'ja',
    hi: 'हाँ',
    pt: 'sim',
    it: 'sì',
    ja: 'はい',
    zh: '是'
  },
  {
    en: 'no',
    es: 'no',
    fr: 'non',
    de: 'nein',
    hi: 'नहीं',
    pt: 'não',
    it: 'no',
    ja: 'いいえ',
    zh: '不'
  },
  {
    en: 'water',
    es: 'agua',
    fr: 'eau',
    de: 'Wasser',
    hi: 'पानी',
    pt: 'água',
    it: 'acqua',
    ja: '水',
    zh: '水'
  },
  {
    en: 'coffee',
    es: 'café',
    fr: 'café',
    de: 'Kaffee',
    hi: 'कॉफ़ी',
    pt: 'café',
    it: 'caffè',
    ja: 'コーヒー',
    zh: '咖啡'
  },
  {
    en: 'tea',
    es: 'té',
    fr: 'thé',
    de: 'Tee',
    hi: 'चाय',
    pt: 'chá',
    it: 'tè',
    ja: 'お茶',
    zh: '茶'
  },
  {
    en: 'bread',
    es: 'pan',
    fr: 'pain',
    de: 'Brot',
    hi: 'रोटी',
    pt: 'pão',
    it: 'pane',
    ja: 'パン',
    zh: '面包'
  },
  {
    en: 'food',
    es: 'comida',
    fr: 'nourriture',
    de: 'Essen',
    hi: 'खाना',
    pt: 'comida',
    it: 'cibo',
    ja: '食べ物',
    zh: '食物'
  },
  {
    en: 'friend',
    es: 'amigo',
    fr: 'ami',
    de: 'Freund',
    hi: 'दोस्त',
    pt: 'amigo',
    it: 'amico',
    ja: '友達',
    zh: '朋友'
  },
  {
    en: 'family',
    es: 'familia',
    fr: 'famille',
    de: 'Familie',
    hi: 'परिवार',
    pt: 'família',
    it: 'famiglia',
    ja: '家族',
    zh: '家庭'
  },
  {
    en: 'love',
    es: 'amor',
    fr: 'amour',
    de: 'Liebe',
    hi: 'प्यार',
    pt: 'amor',
    it: 'amore',
    ja: '愛',
    zh: '爱'
  },
  {
    en: 'peace',
    es: 'paz',
    fr: 'paix',
    de: 'Frieden',
    hi: 'शांति',
    pt: 'paz',
    it: 'pace',
    ja: '平和',
    zh: '和平'
  },
  {
    en: 'world',
    es: 'mundo',
    fr: 'monde',
    de: 'Welt',
    hi: 'दुनिया',
    pt: 'mundo',
    it: 'mondo',
    ja: '世界',
    zh: '世界'
  },
  {
    en: 'book',
    es: 'libro',
    fr: 'livre',
    de: 'Buch',
    hi: 'किताब',
    pt: 'livro',
    it: 'libro',
    ja: '本',
    zh: '书'
  },
  {
    en: 'city',
    es: 'ciudad',
    fr: 'ville',
    de: 'Stadt',
    hi: 'शहर',
    pt: 'cidade',
    it: 'città',
    ja: '都市',
    zh: '城市'
  },
  {
    en: 'house',
    es: 'casa',
    fr: 'maison',
    de: 'Haus',
    hi: 'घर',
    pt: 'casa',
    it: 'casa',
    ja: '家',
    zh: '房子'
  },
  {
    en: 'train',
    es: 'tren',
    fr: 'train',
    de: 'Zug',
    hi: 'ट्रेन',
    pt: 'trem',
    it: 'treno',
    ja: '電車',
    zh: '火车'
  },
  {
    en: 'station',
    es: 'estación',
    fr: 'gare',
    de: 'Bahnhof',
    hi: 'स्टेशन',
    pt: 'estação',
    it: 'stazione',
    ja: '駅',
    zh: '车站'
  },
  {
    en: 'airport',
    es: 'aeropuerto',
    fr: 'aéroport',
    de: 'Flughafen',
    hi: 'हवाई अड्डा',
    pt: 'aeroporto',
    it: 'aeroporto',
    ja: '空港',
    zh: '机场'
  },
  {
    en: 'hotel',
    es: 'hotel',
    fr: 'hôtel',
    de: 'Hotel',
    hi: 'होटल',
    pt: 'hotel',
    it: 'hotel',
    ja: 'ホテル',
    zh: '酒店'
  },
  {
    en: 'hospital',
    es: 'hospital',
    fr: 'hôpital',
    de: 'Krankenhaus',
    hi: 'अस्पताल',
    pt: 'hospital',
    it: 'ospedale',
    ja: '病院',
    zh: '医院'
  },
  {
    en: 'doctor',
    es: 'médico',
    fr: 'médecin',
    de: 'Arzt',
    hi: 'डॉक्टर',
    pt: 'médico',
    it: 'medico',
    ja: '医者',
    zh: '医生'
  },
  {
    en: 'money',
    es: 'dinero',
    fr: 'argent',
    de: 'Geld',
    hi: 'पैसा',
    pt: 'dinheiro',
    it: 'denaro',
    ja: 'お金',
    zh: '钱'
  },
  {
    en: 'ticket',
    es: 'billete',
    fr: 'billet',
    de: 'Fahrkarte',
    hi: 'टिकट',
    pt: 'bilhete',
    it: 'biglietto',
    ja: '切符',
    zh: '票'
  },
  {
    en: 'today',
    es: 'hoy',
    fr: 'aujourd’hui',
    de: 'heute',
    hi: 'आज',
    pt: 'hoje',
    it: 'oggi',
    ja: '今日',
    zh: '今天'
  },
  {
    en: 'tomorrow',
    es: 'mañana',
    fr: 'demain',
    de: 'morgen',
    hi: 'कल',
    pt: 'amanhã',
    it: 'domani',
    ja: '明日',
    zh: '明天'
  },
  {
    en: 'yesterday',
    es: 'ayer',
    fr: 'hier',
    de: 'gestern',
    hi: 'बीता कल',
    pt: 'ontem',
    it: 'ieri',
    ja: '昨日',
    zh: '昨天'
  },
  {
    en: 'morning',
    es: 'mañana',
    fr: 'matin',
    de: 'Morgen',
    hi: 'सुबह',
    pt: 'manhã',
    it: 'mattina',
    ja: '朝',
    zh: '早上'
  },
  {
    en: 'night',
    es: 'noche',
    fr: 'nuit',
    de: 'Nacht',
    hi: 'रात',
    pt: 'noite',
    it: 'notte',
    ja: '夜',
    zh: '晚上'
  },
  {
    en: 'good',
    es: 'bueno',
    fr: 'bon',
    de: 'gut',
    hi: 'अच्छा',
    pt: 'bom',
    it: 'buono',
    ja: '良い',
    zh: '好'
  },
  {
    en: 'bad',
    es: 'malo',
    fr: 'mauvais',
    de: 'schlecht',
    hi: 'बुरा',
    pt: 'ruim',
    it: 'cattivo',
    ja: '悪い',
    zh: '坏'
  },
  {
    en: 'big',
    es: 'grande',
    fr: 'grand',
    de: 'groß',
    hi: 'बड़ा',
    pt: 'grande',
    it: 'grande',
    ja: '大きい',
    zh: '大'
  },
  {
    en: 'small',
    es: 'pequeño',
    fr: 'petit',
    de: 'klein',
    hi: 'छोटा',
    pt: 'pequeno',
    it: 'piccolo',
    ja: '小さい',
    zh: '小'
  },
  {
    en: 'beautiful',
    es: 'hermoso',
    fr: 'beau',
    de: 'schön',
    hi: 'सुंदर',
    pt: 'bonito',
    it: 'bello',
    ja: '美しい',
    zh: '美丽'
  },
  {
    en: 'happy',
    es: 'feliz',
    fr: 'heureux',
    de: 'glücklich',
    hi: 'खुश',
    pt: 'feliz',
    it: 'felice',
    ja: '幸せ',
    zh: '快乐'
  },
  {
    en: 'language',
    es: 'idioma',
    fr: 'langue',
    de: 'Sprache',
    hi: 'भाषा',
    pt: 'idioma',
    it: 'lingua',
    ja: '言語',
    zh: '语言'
  },
  {
    en: 'translation',
    es: 'traducción',
    fr: 'traduction',
    de: 'Übersetzung',
    hi: 'अनुवाद',
    pt: 'tradução',
    it: 'traduzione',
    ja: '翻訳',
    zh: '翻译'
  },
  {
    en: 'question',
    es: 'pregunta',
    fr: 'question',
    de: 'Frage',
    hi: 'सवाल',
    pt: 'pergunta',
    it: 'domanda',
    ja: '質問',
    zh: '问题'
  },
  {
    en: 'answer',
    es: 'respuesta',
    fr: 'réponse',
    de: 'Antwort',
    hi: 'जवाब',
    pt: 'resposta',
    it: 'risposta',
    ja: '答え',
    zh: '答案'
  },
  {
    en: 'help',
    es: 'ayuda',
    fr: 'aide',
    de: 'Hilfe',
    hi: 'मदद',
    pt: 'ajuda',
    it: 'aiuto',
    ja: '助け',
    zh: '帮助'
  },
  {
    en: 'name',
    es: 'nombre',
    fr: 'nom',
    de: 'Name',
    hi: 'नाम',
    pt: 'nome',
    it: 'nome',
    ja: '名前',
    zh: '名字'
  },
  {
    en: 'time',
    es: 'tiempo',
    fr: 'temps',
    de: 'Zeit',
    hi: 'समय',
    pt: 'tempo',
    it: 'tempo',
    ja: '時間',
    zh: '时间'
  },
  {
    en: 'day',
    es: 'día',
    fr: 'jour',
    de: 'Tag',
    hi: 'दिन',
    pt: 'dia',
    it: 'giorno',
    ja: '日',
    zh: '天'
  },
  {
    en: 'week',
    es: 'semana',
    fr: 'semaine',
    de: 'Woche',
    hi: 'हफ़्ता',
    pt: 'semana',
    it: 'settimana',
    ja: '週',
    zh: '星期'
  },
  {
    en: 'month',
    es: 'mes',
    fr: 'mois',
    de: 'Monat',
    hi: 'महीना',
    pt: 'mês',
    it: 'mese',
    ja: '月',
    zh: '月'
  },
  {
    en: 'year',
    es: 'año',
    fr: 'année',
    de: 'Jahr',
    hi: 'साल',
    pt: 'ano',
    it: 'anno',
    ja: '年',
    zh: '年'
  }
];
