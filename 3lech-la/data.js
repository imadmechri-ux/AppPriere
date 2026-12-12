// 3lech la — contenu des cours d'anglais (niveaux 1 à 3, 24 leçons)
// words : [anglais, image (emoji), français, arabe]
// gram  : [phrase avec ___, bonne réponse, [mauvaises réponses], traduction française]
window.LEVELS = [
  { n: 1, icon: "🌱", fr: "Niveau 1 · Premiers pas", ar: "المستوى 1 · الخطوات الأولى" },
  { n: 2, icon: "🚀", fr: "Niveau 2 · Explorateur", ar: "المستوى 2 · المستكشف" },
  { n: 3, icon: "🏆", fr: "Niveau 3 · Voyageur", ar: "المستوى 3 · المسافر" },
];

window.UNITS = [
  // ───────────── NIVEAU 1 ─────────────
  { id: "u1", lvl: 1, icon: "👋", en: "Hello!", fr: "Se présenter", ar: "التعارف",
    words: [
      ["hello", "👋", "bonjour / salut", "مرحبا"],
      ["goodbye", "🙋", "au revoir", "مع السلامة"],
      ["good morning", "🌅", "bonjour (le matin)", "صباح الخير"],
      ["good night", "🌙", "bonne nuit", "تصبح على خير"],
      ["thank you", "🙏", "merci", "شكرا"],
      ["please", "🥺", "s'il te plaît", "من فضلك"],
      ["yes", "✅", "oui", "نعم"],
      ["no", "❌", "non", "لا"],
      ["my name is", "📛", "je m'appelle", "اسمي"],
      ["how are you", "🙂", "comment vas-tu ?", "كيف حالك؟"],
    ],
    tip: {
      fr: "Pour te présenter : « My name is Omar. » = Je m'appelle Omar. « I am 11. » = J'ai 11 ans. Pour demander des nouvelles : « How are you? » On répond : « I'm fine, thank you! » (Je vais bien, merci !)",
      ar: "لتقديم نفسك: « My name is Omar » تعني: اسمي عمر. « I am 11 » تعني: عمري 11 سنة. للسؤال عن الحال نقول: « How are you? » ونجيب: « I'm fine, thank you! » أي: أنا بخير، شكرا!",
    },
    gram: [
      ["___ name is Omar.", "My", ["I", "You"], "Je m'appelle Omar."],
      ["How ___ you?", "are", ["is", "am"], "Comment vas-tu ?"],
      ["Thank ___!", "you", ["me", "your"], "Merci !"],
      ["I'm fine, ___ you.", "thank", ["please", "hello"], "Je vais bien, merci."],
      ["___ am eleven.", "I", ["My", "Me"], "J'ai onze ans."],
    ] },

  { id: "u2", lvl: 1, icon: "🔢", en: "Numbers", fr: "Les nombres", ar: "الأعداد",
    words: [
      ["one", "1️⃣", "un", "واحد"], ["two", "2️⃣", "deux", "اثنان"], ["three", "3️⃣", "trois", "ثلاثة"],
      ["four", "4️⃣", "quatre", "أربعة"], ["five", "5️⃣", "cinq", "خمسة"], ["six", "6️⃣", "six", "ستة"],
      ["seven", "7️⃣", "sept", "سبعة"], ["eight", "8️⃣", "huit", "ثمانية"], ["nine", "9️⃣", "neuf", "تسعة"],
      ["ten", "🔟", "dix", "عشرة"], ["eleven", "11", "onze", "أحد عشر"], ["twelve", "12", "douze", "اثنا عشر"],
    ],
    tip: {
      fr: "« How many? » = Combien ? On répond avec un nombre : « How many cats? — Three cats. » Au pluriel, on ajoute souvent un -s : one cat, two cats.",
      ar: "« How many? » تعني: كم؟ ونجيب بعدد: « How many cats? — Three cats ». في الجمع نضيف غالبا حرف s: one cat و two cats.",
    },
    gram: [
      ["Two + three = ___", "five", ["four", "six"], "Deux + trois = cinq"],
      ["I am ___ years old. (11)", "eleven", ["seven", "twelve"], "J'ai onze ans."],
      ["How ___ cats? — Three cats.", "many", ["much", "old"], "Combien de chats ? — Trois chats."],
      ["Ten − one = ___", "nine", ["eight", "eleven"], "Dix − un = neuf"],
      ["I have two ___.", "cats", ["cat", "a cat"], "J'ai deux chats."],
    ] },

  { id: "u3", lvl: 1, icon: "🎨", en: "Colours", fr: "Les couleurs", ar: "الألوان",
    words: [
      ["red", "🔴", "rouge", "أحمر"], ["blue", "🔵", "bleu", "أزرق"], ["green", "🟢", "vert", "أخضر"],
      ["yellow", "🟡", "jaune", "أصفر"], ["orange", "🟠", "orange", "برتقالي"], ["purple", "🟣", "violet", "بنفسجي"],
      ["black", "⚫", "noir", "أسود"], ["white", "⚪", "blanc", "أبيض"], ["brown", "🟤", "marron", "بني"],
      ["pink", "💗", "rose", "وردي"],
    ],
    tip: {
      fr: "En anglais, la couleur se place AVANT le mot : a red apple (une pomme rouge), a blue car (une voiture bleue). La couleur ne prend jamais de -s.",
      ar: "في الإنجليزية يأتي اللون قبل الاسم: a red apple (تفاحة حمراء)، a blue car (سيارة زرقاء). ولا يُضاف حرف s إلى اللون أبدا.",
    },
    gram: [
      ["The sky is ___.", "blue", ["red", "black"], "Le ciel est bleu."],
      ["A banana is ___.", "yellow", ["purple", "blue"], "Une banane est jaune."],
      ["I have a ___.", "red car", ["car red", "cars red"], "J'ai une voiture rouge."],
      ["Grass is ___.", "green", ["pink", "white"], "L'herbe est verte."],
      ["Milk is ___.", "white", ["brown", "green"], "Le lait est blanc."],
    ] },

  { id: "u4", lvl: 1, icon: "🐾", en: "Animals", fr: "Les animaux", ar: "الحيوانات",
    words: [
      ["cat", "🐱", "chat", "قطة"], ["dog", "🐶", "chien", "كلب"], ["bird", "🐦", "oiseau", "طائر"],
      ["fish", "🐟", "poisson", "سمكة"], ["horse", "🐴", "cheval", "حصان"], ["cow", "🐄", "vache", "بقرة"],
      ["lion", "🦁", "lion", "أسد"], ["elephant", "🐘", "éléphant", "فيل"], ["rabbit", "🐰", "lapin", "أرنب"],
      ["camel", "🐪", "chameau", "جمل"],
    ],
    tip: {
      fr: "« a » devant un son de consonne : a dog, a cat. « an » devant un son de voyelle (a, e, i, o, u) : an elephant, an apple. Au pluriel, on ajoute -s : two dogs.",
      ar: "نستعمل a قبل الكلمة التي تبدأ بصوت ساكن: a dog. ونستعمل an قبل الكلمة التي تبدأ بصوت حرف علة (a, e, i, o, u): an elephant. وفي الجمع نضيف s: two dogs.",
    },
    gram: [
      ["___ elephant", "an", ["a", "two"], "un éléphant"],
      ["___ dog", "a", ["an", "two"], "un chien"],
      ["three ___", "cats", ["cat", "a cat"], "trois chats"],
      ["A ___ can fly.", "bird", ["cow", "fish"], "Un oiseau peut voler."],
      ["A ___ lives in the sea.", "fish", ["horse", "lion"], "Un poisson vit dans la mer."],
    ] },

  { id: "u5", lvl: 1, icon: "👨‍👩‍👧‍👦", en: "My family", fr: "Ma famille", ar: "عائلتي",
    words: [
      ["mother", "👩", "mère", "أم"], ["father", "👨", "père", "أب"], ["brother", "👦", "frère", "أخ"],
      ["sister", "👧", "sœur", "أخت"], ["grandmother", "👵", "grand-mère", "جدة"], ["grandfather", "👴", "grand-père", "جد"],
      ["uncle", "🧔", "oncle", "عم / خال"], ["aunt", "👩‍🦱", "tante", "عمة / خالة"], ["baby", "👶", "bébé", "رضيع"],
      ["family", "👨‍👩‍👧", "famille", "عائلة"],
    ],
    tip: {
      fr: "my = mon / ma, your = ton / ta, his = son / sa (pour un garçon), her = son / sa (pour une fille). « Omar's sister » = la sœur d'Omar.",
      ar: "my = ـي (لي)، your = ـكَ (لك)، his = ـهُ (للمذكر)، her = ـها (للمؤنث). و« Omar's sister » تعني: أخت عمر.",
    },
    gram: [
      ["Arij is Omar's ___.", "sister", ["brother", "uncle"], "Arij est la sœur d'Omar."],
      ["Omar is Arij's ___.", "brother", ["sister", "aunt"], "Omar est le frère d'Arij."],
      ["Imad is Omar's ___.", "uncle", ["aunt", "baby"], "Imad est l'oncle d'Omar."],
      ["Omar loves ___ grandfather.", "his", ["her", "my"], "Omar aime son grand-père."],
      ["Arij loves ___ grandmother.", "her", ["his", "your"], "Arij aime sa grand-mère."],
    ] },

  { id: "u6", lvl: 1, icon: "🎒", en: "At school", fr: "À l'école", ar: "في المدرسة",
    words: [
      ["book", "📕", "livre", "كتاب"], ["pen", "🖊️", "stylo", "قلم"], ["pencil", "✏️", "crayon", "قلم رصاص"],
      ["bag", "🎒", "cartable", "حقيبة"], ["ruler", "📏", "règle", "مسطرة"], ["teacher", "🧑‍🏫", "enseignant", "معلم"],
      ["chair", "🪑", "chaise", "كرسي"], ["scissors", "✂️", "ciseaux", "مقص"], ["computer", "💻", "ordinateur", "حاسوب"],
      ["school", "🏫", "école", "مدرسة"],
    ],
    tip: {
      fr: "This is = Voici / C'est (un seul objet). These are = Voici / Ce sont (plusieurs objets). En classe : Open your book (ouvre ton livre), Sit down (assieds-toi), Listen (écoute).",
      ar: "This is = هذا / هذه (لشيء واحد). These are = هذه (لعدة أشياء). في القسم: Open your book (افتح كتابك)، Sit down (اجلس)، Listen (استمع).",
    },
    gram: [
      ["___ is my pen.", "This", ["These", "Are"], "Voici mon stylo."],
      ["___ are my books.", "These", ["This", "Is"], "Voici mes livres."],
      ["___ your book, please.", "Open", ["Sit", "Listen"], "Ouvre ton livre, s'il te plaît."],
      ["Sit ___, please.", "down", ["up", "on"], "Assieds-toi, s'il te plaît."],
      ["I cut paper with ___.", "scissors", ["a ruler", "a pen"], "Je coupe du papier avec des ciseaux."],
    ] },

  { id: "u7", lvl: 1, icon: "🍎", en: "Food", fr: "La nourriture", ar: "الطعام",
    words: [
      ["apple", "🍎", "pomme", "تفاحة"], ["bread", "🍞", "pain", "خبز"], ["milk", "🥛", "lait", "حليب"],
      ["water", "💧", "eau", "ماء"], ["egg", "🥚", "œuf", "بيضة"], ["cheese", "🧀", "fromage", "جبن"],
      ["banana", "🍌", "banane", "موزة"], ["chicken", "🍗", "poulet", "دجاج"], ["rice", "🍚", "riz", "أرز"],
      ["cake", "🍰", "gâteau", "كعكة"],
    ],
    tip: {
      fr: "I like = j'aime. I don't like = je n'aime pas. Do you like...? = Aimes-tu... ? Réponses : Yes, I do. / No, I don't.",
      ar: "I like = أحب. I don't like = لا أحب. Do you like...? = هل تحب...؟ والجواب: Yes, I do (نعم) أو No, I don't (لا).",
    },
    gram: [
      ["I ___ apples. 😋", "like", ["likes", "liking"], "J'aime les pommes."],
      ["I don't ___ milk.", "like", ["likes", "do"], "Je n'aime pas le lait."],
      ["Do you like cake? — Yes, I ___.", "do", ["am", "like"], "Tu aimes le gâteau ? — Oui."],
      ["Do you like eggs? — No, I ___.", "don't", ["not", "no"], "Tu aimes les œufs ? — Non."],
      ["___ you like rice?", "Do", ["Are", "Is"], "Aimes-tu le riz ?"],
    ] },

  { id: "u8", lvl: 1, icon: "📅", en: "Days of the week", fr: "Les jours", ar: "أيام الأسبوع", pics: false,
    words: [
      ["Monday", "📅", "lundi", "الاثنين"], ["Tuesday", "📅", "mardi", "الثلاثاء"], ["Wednesday", "📅", "mercredi", "الأربعاء"],
      ["Thursday", "📅", "jeudi", "الخميس"], ["Friday", "📅", "vendredi", "الجمعة"], ["Saturday", "📅", "samedi", "السبت"],
      ["Sunday", "📅", "dimanche", "الأحد"], ["today", "📍", "aujourd'hui", "اليوم"], ["tomorrow", "⏭️", "demain", "غدا"],
      ["weekend", "🎉", "week-end", "عطلة نهاية الأسبوع"],
    ],
    tip: {
      fr: "Les jours prennent toujours une MAJUSCULE : Monday, Friday. On dit « on » devant un jour : on Monday (lundi).",
      ar: "أيام الأسبوع تبدأ دائما بحرف كبير: Monday و Friday. ونقول on قبل اليوم: on Monday (يوم الاثنين).",
    },
    gram: [
      ["I go to school ___ Monday.", "on", ["in", "at"], "Je vais à l'école le lundi."],
      ["After Monday comes ___.", "Tuesday", ["Sunday", "Friday"], "Après lundi vient mardi."],
      ["Today is Friday. Tomorrow is ___.", "Saturday", ["Thursday", "Monday"], "Aujourd'hui c'est vendredi. Demain c'est samedi."],
      ["There are ___ days in a week.", "seven", ["five", "ten"], "Il y a sept jours dans une semaine."],
      ["Saturday and Sunday are the ___.", "weekend", ["today", "tomorrow"], "Samedi et dimanche, c'est le week-end."],
    ] },

  // ───────────── NIVEAU 2 ─────────────
  { id: "u9", lvl: 2, icon: "🧍", en: "My body", fr: "Le corps", ar: "الجسم",
    words: [
      ["eyes", "👀", "yeux", "عينان"], ["ear", "👂", "oreille", "أذن"], ["nose", "👃", "nez", "أنف"],
      ["mouth", "👄", "bouche", "فم"], ["hand", "✋", "main", "يد"], ["foot", "🦶", "pied", "قدم"],
      ["leg", "🦵", "jambe", "ساق"], ["arm", "💪", "bras", "ذراع"], ["hair", "💇", "cheveux", "شعر"],
      ["teeth", "🦷", "dents", "أسنان"],
    ],
    tip: {
      fr: "have got = avoir (ce qu'on possède, le corps). I / you / we / they have got. He / she / it HAS got. Ex. : She has got long hair (elle a les cheveux longs).",
      ar: "have got تعني: لديه / يملك. نقول I / you / we / they have got، ومع he / she / it نقول has got. مثال: She has got long hair (لديها شعر طويل).",
    },
    gram: [
      ["I ___ got two hands.", "have", ["has", "am"], "J'ai deux mains."],
      ["She ___ got long hair.", "has", ["have", "is"], "Elle a les cheveux longs."],
      ["A cat ___ got four legs.", "has", ["have", "are"], "Un chat a quatre pattes."],
      ["I hear with my ___.", "ears", ["eyes", "feet"], "J'entends avec mes oreilles."],
      ["I see with my ___.", "eyes", ["nose", "hands"], "Je vois avec mes yeux."],
    ] },

  { id: "u10", lvl: 2, icon: "👕", en: "Clothes", fr: "Les vêtements", ar: "الملابس",
    words: [
      ["shirt", "👔", "chemise", "قميص"], ["T-shirt", "👕", "tee-shirt", "تي شيرت"], ["trousers", "👖", "pantalon", "سروال"],
      ["dress", "👗", "robe", "فستان"], ["shoes", "👟", "chaussures", "حذاء"], ["cap", "🧢", "casquette", "قبعة"],
      ["coat", "🧥", "manteau", "معطف"], ["socks", "🧦", "chaussettes", "جوارب"], ["scarf", "🧣", "écharpe", "وشاح"],
      ["gloves", "🧤", "gants", "قفازات"],
    ],
    tip: {
      fr: "Pour dire ce qu'on porte en ce moment : I am wearing..., she is wearing..., they are wearing... (be + verbe en -ing).",
      ar: "لنقول ما نلبسه الآن: I am wearing... و she is wearing... و they are wearing... (فعل be + الفعل مع ing).",
    },
    gram: [
      ["She is ___ a dress.", "wearing", ["wear", "wears"], "Elle porte une robe."],
      ["I ___ wearing shoes.", "am", ["is", "are"], "Je porte des chaussures."],
      ["They ___ wearing coats.", "are", ["is", "am"], "Ils portent des manteaux."],
      ["It's cold. Put on your ___. 🧤", "gloves", ["T-shirt", "cap"], "Il fait froid. Mets tes gants."],
      ["I put my ___ on my feet.", "socks", ["scarf", "gloves"], "Je mets mes chaussettes aux pieds."],
    ] },

  { id: "u11", lvl: 2, icon: "🌦️", en: "The weather", fr: "La météo", ar: "الطقس",
    words: [
      ["sunny", "☀️", "ensoleillé", "مشمس"], ["rainy", "🌧️", "pluvieux", "ممطر"], ["cloudy", "☁️", "nuageux", "غائم"],
      ["windy", "🌬️", "venteux", "عاصف"], ["snowy", "❄️", "neigeux", "مثلج"], ["hot", "🥵", "chaud", "حار"],
      ["cold", "🥶", "froid", "بارد"], ["storm", "⛈️", "orage", "عاصفة رعدية"], ["rainbow", "🌈", "arc-en-ciel", "قوس قزح"],
      ["summer", "🏖️", "été", "صيف"], ["winter", "⛄", "hiver", "شتاء"],
    ],
    tip: {
      fr: "What's the weather like? = Quel temps fait-il ? On répond avec « It's... » : It's sunny (il fait beau), It's cold (il fait froid).",
      ar: "What's the weather like? تعني: كيف هو الطقس؟ ونجيب بـ It's: It's sunny (الجو مشمس)، It's cold (الجو بارد).",
    },
    gram: [
      ["___ the weather like?", "What's", ["How's", "Where's"], "Quel temps fait-il ?"],
      ["It's ___ today. ☀️", "sunny", ["snowy", "rainy"], "Il fait beau aujourd'hui."],
      ["In winter it is ___.", "cold", ["hot", "sunny"], "En hiver, il fait froid."],
      ["Take an umbrella, it's ___.", "rainy", ["sunny", "hot"], "Prends un parapluie, il pleut."],
      ["In summer we go to the beach because it is ___.", "hot", ["cold", "snowy"], "En été on va à la plage parce qu'il fait chaud."],
    ] },

  { id: "u12", lvl: 2, icon: "🏠", en: "My house", fr: "La maison", ar: "المنزل",
    words: [
      ["house", "🏠", "maison", "منزل"], ["kitchen", "🍳", "cuisine", "مطبخ"], ["bedroom", "🛏️", "chambre", "غرفة نوم"],
      ["bathroom", "🛁", "salle de bain", "حمام"], ["door", "🚪", "porte", "باب"], ["window", "🪟", "fenêtre", "نافذة"],
      ["garden", "🌳", "jardin", "حديقة"], ["sofa", "🛋️", "canapé", "أريكة"], ["lamp", "💡", "lampe", "مصباح"],
      ["television", "📺", "télévision", "تلفاز"],
    ],
    tip: {
      fr: "There is = il y a (une seule chose). There are = il y a (plusieurs choses). There is a sofa. There are two bedrooms.",
      ar: "There is = يوجد (لشيء واحد). There are = توجد (لعدة أشياء). There is a sofa (توجد أريكة). There are two bedrooms (توجد غرفتا نوم).",
    },
    gram: [
      ["There ___ a sofa in the living room.", "is", ["are", "am"], "Il y a un canapé dans le salon."],
      ["There ___ two bedrooms.", "are", ["is", "be"], "Il y a deux chambres."],
      ["I sleep in the ___.", "bedroom", ["kitchen", "garden"], "Je dors dans la chambre."],
      ["Mum cooks in the ___.", "kitchen", ["bathroom", "bedroom"], "Maman cuisine dans la cuisine."],
      ["I take a shower in the ___.", "bathroom", ["garden", "kitchen"], "Je prends une douche dans la salle de bain."],
    ] },

  { id: "u13", lvl: 2, icon: "⏰", en: "My day", fr: "Ma journée", ar: "يومي",
    words: [
      ["wake up", "⏰", "je me réveille", "أستيقظ"], ["brush my teeth", "🪥", "je me brosse les dents", "أنظف أسناني"],
      ["have breakfast", "🥣", "je prends le petit-déjeuner", "أتناول الفطور"], ["go to school", "🏫", "je vais à l'école", "أذهب إلى المدرسة"],
      ["do my homework", "📝", "je fais mes devoirs", "أقوم بواجباتي"], ["play", "🎮", "je joue", "ألعب"],
      ["have dinner", "🍽️", "je dîne", "أتناول العشاء"], ["go to bed", "🛌", "je vais au lit", "أذهب إلى النوم"],
      ["read", "📖", "je lis", "أقرأ"], ["watch TV", "📺", "je regarde la télé", "أشاهد التلفاز"],
    ],
    tip: {
      fr: "Présent simple = les habitudes. Avec he / she / it, on ajoute -s au verbe : I play / he plays, I go / she goes, I watch / he watches, I do / she does, I have / he has.",
      ar: "المضارع البسيط للعادات اليومية. مع he / she / it نضيف s إلى الفعل: I play / he plays، I go / she goes، I watch / he watches، I do / she does، I have / he has.",
    },
    gram: [
      ["Omar ___ up at seven.", "wakes", ["wake", "waking"], "Omar se réveille à sept heures."],
      ["I ___ to school by bus.", "go", ["goes", "going"], "Je vais à l'école en bus."],
      ["Arij ___ her homework.", "does", ["do", "doing"], "Arij fait ses devoirs."],
      ["We ___ dinner at eight.", "have", ["has", "having"], "Nous dînons à huit heures."],
      ["He ___ TV after school.", "watches", ["watch", "watchs"], "Il regarde la télé après l'école."],
    ] },

  { id: "u14", lvl: 2, icon: "🤸", en: "I can!", fr: "Je sais faire !", ar: "أستطيع!",
    words: [
      ["swim", "🏊", "nager", "أسبح"], ["run", "🏃", "courir", "أركض"], ["dance", "💃", "danser", "أرقص"],
      ["sing", "🎤", "chanter", "أغني"], ["draw", "🎨", "dessiner", "أرسم"], ["ride a bike", "🚲", "faire du vélo", "أركب الدراجة"],
      ["play football", "⚽", "jouer au foot", "ألعب كرة القدم"], ["cook", "🧑‍🍳", "cuisiner", "أطبخ"],
      ["jump", "🦘", "sauter", "أقفز"], ["climb", "🧗", "grimper", "أتسلق"],
    ],
    tip: {
      fr: "can = savoir / pouvoir. can't = ne pas savoir / ne pas pouvoir. Après can, le verbe reste simple (sans to, sans -s) : She can swim.",
      ar: "can تعني: يستطيع. و can't تعني: لا يستطيع. بعد can يبقى الفعل في صيغته البسيطة (بدون to وبدون s): She can swim.",
    },
    gram: [
      ["Fish ___ swim.", "can", ["can't", "cans"], "Les poissons savent nager."],
      ["A cat ___ fly.", "can't", ["can", "is"], "Un chat ne peut pas voler."],
      ["___ you ride a bike? — Yes, I can.", "Can", ["Do", "Are"], "Sais-tu faire du vélo ? — Oui."],
      ["She can ___ very well.", "sing", ["sings", "to sing"], "Elle chante très bien."],
      ["A kangaroo can ___ very high.", "jump", ["swim", "climb"], "Un kangourou peut sauter très haut."],
    ] },

  { id: "u15", lvl: 2, icon: "🕒", en: "What time is it?", fr: "L'heure", ar: "الساعة",
    words: [
      ["one o'clock", "🕐", "une heure", "الساعة الواحدة"], ["two o'clock", "🕑", "deux heures", "الساعة الثانية"],
      ["three o'clock", "🕒", "trois heures", "الساعة الثالثة"], ["half past four", "🕟", "quatre heures et demie", "الساعة الرابعة والنصف"],
      ["six o'clock", "🕕", "six heures", "الساعة السادسة"], ["half past seven", "🕢", "sept heures et demie", "الساعة السابعة والنصف"],
      ["nine o'clock", "🕘", "neuf heures", "الساعة التاسعة"], ["twelve o'clock", "🕛", "douze heures", "الساعة الثانية عشرة"],
      ["morning", "🌅", "le matin", "الصباح"], ["evening", "🌆", "le soir", "المساء"],
    ],
    tip: {
      fr: "What time is it? = Quelle heure est-il ? It's three o'clock = Il est trois heures. half past = et demie, quarter past = et quart. « at » devant une heure : at 7 o'clock. « in » devant the morning / the afternoon / the evening.",
      ar: "What time is it? تعني: كم الساعة؟ و It's three o'clock تعني: الساعة الثالثة. half past = والنصف، quarter past = والربع. نقول at قبل الساعة: at 7 o'clock، ونقول in قبل the morning و the afternoon و the evening.",
    },
    gram: [
      ["What ___ is it?", "time", ["hour", "clock"], "Quelle heure est-il ?"],
      ["I get up ___ seven o'clock.", "at", ["in", "on"], "Je me lève à sept heures."],
      ["I go to school ___ the morning.", "in", ["at", "on"], "Je vais à l'école le matin."],
      ["It's half ___ three.", "past", ["to", "at"], "Il est trois heures et demie."],
      ["Sixty minutes = one ___.", "hour", ["day", "week"], "Soixante minutes = une heure."],
    ] },

  { id: "u16", lvl: 2, icon: "🏙️", en: "In town", fr: "En ville", ar: "في المدينة",
    words: [
      ["shop", "🏪", "magasin", "متجر"], ["hospital", "🏥", "hôpital", "مستشفى"], ["park", "🏞️", "parc", "حديقة عامة"],
      ["mosque", "🕌", "mosquée", "مسجد"], ["beach", "🏖️", "plage", "شاطئ"], ["market", "🛒", "marché", "سوق"],
      ["bank", "🏦", "banque", "بنك"], ["cinema", "🎬", "cinéma", "سينما"], ["library", "📚", "bibliothèque", "مكتبة"],
      ["pharmacy", "💊", "pharmacie", "صيدلية"],
    ],
    tip: {
      fr: "Where is...? = Où est... ? next to = à côté de, opposite = en face de, between = entre, near = près de.",
      ar: "Where is...? تعني: أين...؟ next to = بجانب، opposite = مقابل، between = بين، near = قرب.",
    },
    gram: [
      ["___ is the bank?", "Where", ["What", "Who"], "Où est la banque ?"],
      ["The park is next ___ the school.", "to", ["of", "at"], "Le parc est à côté de l'école."],
      ["I buy medicine at the ___.", "pharmacy", ["cinema", "beach"], "J'achète des médicaments à la pharmacie."],
      ["I borrow books at the ___.", "library", ["bank", "market"], "J'emprunte des livres à la bibliothèque."],
      ["The shop is ___ the bank and the cinema.", "between", ["next", "opposite of"], "Le magasin est entre la banque et le cinéma."],
    ] },

  // ───────────── NIVEAU 3 ─────────────
  { id: "u17", lvl: 3, icon: "🎬", en: "Right now!", fr: "En ce moment", ar: "الآن",
    words: [
      ["eating", "🍽️", "en train de manger", "يأكل"], ["sleeping", "😴", "en train de dormir", "ينام"],
      ["running", "🏃", "en train de courir", "يركض"], ["reading", "📖", "en train de lire", "يقرأ"],
      ["writing", "✍️", "en train d'écrire", "يكتب"], ["playing", "🎮", "en train de jouer", "يلعب"],
      ["talking", "🗣️", "en train de parler", "يتكلم"], ["listening", "🎧", "en train d'écouter", "يستمع"],
      ["walking", "🚶", "en train de marcher", "يمشي"], ["cooking", "🍳", "en train de cuisiner", "يطبخ"],
    ],
    tip: {
      fr: "Présent continu = ce qui se passe MAINTENANT : am / is / are + verbe en -ing. I am reading. Attention : run → running, write → writing, sit → sitting.",
      ar: "المضارع المستمر لما يحدث الآن: am / is / are + الفعل مع ing. مثال: I am reading. انتبه: run تصبح running، و write تصبح writing، و sit تصبح sitting.",
    },
    gram: [
      ["Look! The baby is ___.", "sleeping", ["sleep", "sleeps"], "Regarde ! Le bébé dort."],
      ["I ___ reading a book now.", "am", ["is", "are"], "Je lis un livre en ce moment."],
      ["They are ___ football.", "playing", ["play", "plays"], "Ils jouent au foot."],
      ["She is ___ a letter.", "writing", ["writeing", "write"], "Elle écrit une lettre."],
      ["Listen! Omar ___ singing.", "is", ["are", "am"], "Écoute ! Omar chante."],
    ] },

  { id: "u18", lvl: 3, icon: "⏪", en: "Yesterday", fr: "Le passé", ar: "الماضي",
    words: [
      ["yesterday", "⏪", "hier", "أمس"], ["last week", "🗓️", "la semaine dernière", "الأسبوع الماضي"],
      ["went", "🚶", "je suis allé (go)", "ذهبت"], ["ate", "🍽️", "j'ai mangé (eat)", "أكلت"],
      ["saw", "👀", "j'ai vu (see)", "رأيت"], ["played", "🎮", "j'ai joué (play)", "لعبت"],
      ["visited", "🧳", "j'ai visité (visit)", "زرت"], ["watched", "📺", "j'ai regardé (watch)", "شاهدت"],
      ["had", "🥪", "j'ai eu / j'ai pris (have)", "تناولت / كان لدي"], ["was", "🙂", "j'étais (be)", "كنت"],
    ],
    tip: {
      fr: "Passé simple (prétérit) : verbes réguliers + -ed : play → played, visit → visited. Verbes irréguliers à apprendre par cœur : go → went, eat → ate, see → saw, have → had, be → was / were.",
      ar: "الماضي البسيط: الأفعال المنتظمة نضيف لها ed: play تصبح played، و visit تصبح visited. الأفعال الشاذة تُحفظ: go تصبح went، و eat تصبح ate، و see تصبح saw، و have تصبح had، و be تصبح was / were.",
    },
    gram: [
      ["Yesterday I ___ to the beach.", "went", ["go", "goed"], "Hier je suis allé à la plage."],
      ["Last night we ___ a film.", "watched", ["watch", "watching"], "Hier soir nous avons regardé un film."],
      ["She ___ her grandmother last week.", "visited", ["visits", "visit"], "Elle a rendu visite à sa grand-mère la semaine dernière."],
      ["I ___ happy yesterday.", "was", ["am", "were"], "J'étais content hier."],
      ["They ___ couscous for lunch.", "ate", ["eat", "eated"], "Ils ont mangé du couscous au déjeuner."],
    ] },

  { id: "u19", lvl: 3, icon: "📏", en: "Bigger, better!", fr: "Comparer", ar: "المقارنة",
    words: [
      ["bigger", "🐘", "plus grand", "أكبر"], ["smaller", "🐭", "plus petit", "أصغر"], ["taller", "🦒", "plus grand (taille)", "أطول"],
      ["faster", "🐆", "plus rapide", "أسرع"], ["slower", "🐢", "plus lent", "أبطأ"], ["older", "👴", "plus âgé", "أكبر سنا"],
      ["younger", "👶", "plus jeune", "أصغر سنا"], ["better", "👍", "meilleur", "أفضل"], ["worse", "👎", "pire", "أسوأ"],
      ["hotter", "🔥", "plus chaud", "أكثر حرارة"],
    ],
    tip: {
      fr: "Pour comparer : adjectif court + -er + than. big → bigger than (plus grand que). Irréguliers : good → better, bad → worse.",
      ar: "للمقارنة: صفة قصيرة + er + than. مثال: big تصبح bigger than (أكبر من). وهناك صفات شاذة: good تصبح better، و bad تصبح worse.",
    },
    gram: [
      ["An elephant is ___ than a mouse.", "bigger", ["smaller", "big"], "Un éléphant est plus grand qu'une souris."],
      ["Arij is ___ than Omar.", "older", ["younger", "old"], "Arij est plus âgée qu'Omar."],
      ["A cheetah is faster ___ a tortoise.", "than", ["that", "then"], "Un guépard est plus rapide qu'une tortue."],
      ["This film is ___ than the book. 👍", "better", ["gooder", "good"], "Ce film est meilleur que le livre."],
      ["Summer is ___ than winter.", "hotter", ["hoter", "colder"], "L'été est plus chaud que l'hiver."],
    ] },

  { id: "u20", lvl: 3, icon: "❓", en: "Questions", fr: "Poser des questions", ar: "طرح الأسئلة",
    words: [
      ["what", "❓", "quoi / que", "ماذا"], ["where", "📍", "où", "أين"], ["when", "🗓️", "quand", "متى"],
      ["who", "🧑", "qui", "من"], ["why", "🤔", "pourquoi", "لماذا"], ["how", "🛠️", "comment", "كيف"],
      ["how many", "🔢", "combien (nombre)", "كم (العدد)"], ["how old", "🎂", "quel âge", "كم العمر"],
      ["which", "👉", "lequel / laquelle", "أي"], ["whose", "🔑", "à qui", "لمن"],
    ],
    tip: {
      fr: "Les mots pour poser des questions commencent souvent par « wh » : what, where, when, who, why. Et avec how : how old (quel âge), how many (combien).",
      ar: "كلمات السؤال تبدأ غالبا بـ wh: what و where و when و who و why. ومع how نقول: how old (كم العمر)، how many (كم العدد).",
    },
    gram: [
      ["___ do you live? — In Tunis.", "Where", ["When", "Who"], "Où habites-tu ? — À Tunis."],
      ["___ is your birthday? — In May.", "When", ["Where", "What"], "Quand est ton anniversaire ? — En mai."],
      ["___ is that boy? — My brother.", "Who", ["What", "Why"], "Qui est ce garçon ? — Mon frère."],
      ["___ are you sad? — Because I'm tired.", "Why", ["How", "Who"], "Pourquoi es-tu triste ? — Parce que je suis fatigué."],
      ["How ___ are you? — I'm eleven.", "old", ["many", "much"], "Quel âge as-tu ? — J'ai onze ans."],
    ] },

  { id: "u21", lvl: 3, icon: "✈️", en: "Travelling", fr: "Le voyage", ar: "السفر",
    words: [
      ["plane", "✈️", "avion", "طائرة"], ["train", "🚆", "train", "قطار"], ["suitcase", "🧳", "valise", "حقيبة سفر"],
      ["ticket", "🎫", "billet", "تذكرة"], ["passport", "🛂", "passeport", "جواز سفر"], ["holiday", "🏝️", "vacances", "عطلة"],
      ["hotel", "🏨", "hôtel", "فندق"], ["map", "🗺️", "carte", "خريطة"], ["camera", "📷", "appareil photo", "كاميرا"],
      ["airport", "🛫", "aéroport", "مطار"],
    ],
    tip: {
      fr: "Futur proche avec « going to » pour un projet : I am going to visit Paris (je vais visiter Paris). am / is / are + going to + verbe.",
      ar: "للحديث عن خطة في المستقبل نستعمل going to: I am going to visit Paris (سأزور باريس). القاعدة: am / is / are + going to + الفعل.",
    },
    gram: [
      ["I am ___ to visit France.", "going", ["go", "goes"], "Je vais visiter la France."],
      ["We ___ going to take the plane.", "are", ["is", "am"], "Nous allons prendre l'avion."],
      ["She is going ___ pack her suitcase.", "to", ["for", "at"], "Elle va faire sa valise."],
      ["Tomorrow they are going to ___ Djerba.", "visit", ["visited", "visits"], "Demain ils vont visiter Djerba."],
      ["You need a ___ to travel to another country.", "passport", ["camera", "map"], "Il faut un passeport pour voyager dans un autre pays."],
    ] },

  { id: "u22", lvl: 3, icon: "😀", en: "Feelings", fr: "Les émotions", ar: "المشاعر",
    words: [
      ["happy", "😀", "heureux", "سعيد"], ["sad", "😢", "triste", "حزين"], ["angry", "😠", "en colère", "غاضب"],
      ["tired", "😴", "fatigué", "متعب"], ["scared", "😨", "avoir peur", "خائف"], ["hungry", "🤤", "avoir faim", "جائع"],
      ["thirsty", "🥤", "avoir soif", "عطشان"], ["bored", "🥱", "s'ennuyer", "يشعر بالملل"], ["surprised", "😲", "surpris", "متفاجئ"],
      ["excited", "🤩", "très impatient / ravi", "متحمس"],
    ],
    tip: {
      fr: "En anglais, on « EST » affamé ou assoiffé : I am hungry (j'ai faim), I am thirsty (j'ai soif), I am scared (j'ai peur). because = parce que.",
      ar: "في الإنجليزية نستعمل فعل be مع المشاعر: I am hungry (أنا جائع)، I am thirsty (أنا عطشان)، I am scared (أنا خائف). و because تعني: لأن.",
    },
    gram: [
      ["I'm ___. I want to eat.", "hungry", ["thirsty", "tired"], "J'ai faim. Je veux manger."],
      ["She is sad ___ her cat is ill.", "because", ["but", "and"], "Elle est triste parce que son chat est malade."],
      ["I ___ thirsty.", "am", ["have", "is"], "J'ai soif."],
      ["He is ___. He wants to sleep.", "tired", ["happy", "angry"], "Il est fatigué. Il veut dormir."],
      ["It's my birthday! I'm so ___!", "happy", ["sad", "bored"], "C'est mon anniversaire ! Je suis si content !"],
    ] },

  { id: "u23", lvl: 3, icon: "⚽", en: "Sports & hobbies", fr: "Sports et loisirs", ar: "الرياضة والهوايات",
    words: [
      ["football", "⚽", "football", "كرة القدم"], ["basketball", "🏀", "basket", "كرة السلة"], ["tennis", "🎾", "tennis", "التنس"],
      ["swimming", "🏊", "natation", "السباحة"], ["cycling", "🚴", "vélo", "ركوب الدراجات"], ["chess", "♟️", "échecs", "الشطرنج"],
      ["music", "🎵", "musique", "الموسيقى"], ["painting", "🎨", "peinture", "الرسم"], ["video games", "🎮", "jeux vidéo", "ألعاب الفيديو"],
      ["reading", "📚", "lecture", "القراءة"],
    ],
    tip: {
      fr: "play + sport de ballon (play football), go + activité en -ing (go swimming). Fréquence : always (toujours), often (souvent), sometimes (parfois), never (jamais) — avant le verbe.",
      ar: "play مع الرياضات بالكرة (play football)، و go مع الأنشطة المنتهية بـ ing (go swimming). كلمات التكرار: always (دائما)، often (غالبا)، sometimes (أحيانا)، never (أبدا)، وتوضع قبل الفعل.",
    },
    gram: [
      ["I ___ football every Saturday.", "play", ["go", "do"], "Je joue au foot tous les samedis."],
      ["We go ___ in summer.", "swimming", ["swim", "football"], "Nous allons nager en été."],
      ["I ___ play chess. (jamais)", "never", ["always", "often"], "Je ne joue jamais aux échecs."],
      ["She ___ reads before bed. (toujours)", "always", ["never", "sometimes"], "Elle lit toujours avant de dormir."],
      ["He plays ___ with a big orange ball.", "basketball", ["chess", "tennis"], "Il joue au basket avec un gros ballon orange."],
    ] },

  { id: "u24", lvl: 3, icon: "🌍", en: "Around the world", fr: "Les pays", ar: "البلدان", pics: false,
    words: [
      ["Tunisia", "🇹🇳", "Tunisie", "تونس"], ["France", "🇫🇷", "France", "فرنسا"], ["England", "💂", "Angleterre", "إنجلترا"],
      ["the United States", "🗽", "États-Unis", "الولايات المتحدة"], ["Algeria", "🇩🇿", "Algérie", "الجزائر"],
      ["Morocco", "🇲🇦", "Maroc", "المغرب"], ["Italy", "🇮🇹", "Italie", "إيطاليا"], ["Spain", "🇪🇸", "Espagne", "إسبانيا"],
      ["Egypt", "🇪🇬", "Égypte", "مصر"], ["Japan", "🇯🇵", "Japon", "اليابان"],
    ],
    tip: {
      fr: "I'm from Tunisia = je viens de Tunisie. I'm Tunisian = je suis tunisien. Les pays ET les nationalités prennent une majuscule : France, French.",
      ar: "I'm from Tunisia تعني: أنا من تونس. و I'm Tunisian تعني: أنا تونسي. أسماء البلدان والجنسيات تبدأ بحرف كبير: France و French.",
    },
    gram: [
      ["I'm ___ Tunisia.", "from", ["in", "of"], "Je viens de Tunisie."],
      ["People from France are ___.", "French", ["France", "Frenchs"], "Les habitants de la France sont français."],
      ["I ___ Arabic and French.", "speak", ["speaks", "speaking"], "Je parle arabe et français."],
      ["Where ___ you from?", "are", ["is", "do"], "D'où viens-tu ?"],
      ["Tunis is the capital of ___.", "Tunisia", ["Egypt", "Italy"], "Tunis est la capitale de la Tunisie."],
    ] },
];

// Récompenses proposées par défaut (modifiables par les parents)
window.DEFAULT_REWARDS = [
  { id: "r1", emoji: "🍬", label: "Une friandise", ar: "حلوى", cost: 100 },
  { id: "r2", emoji: "📞", label: "Appel vidéo avec tonton Imad", ar: "مكالمة فيديو مع تونتون عماد", cost: 150 },
  { id: "r3", emoji: "🎡", label: "Sortie ou moment en famille", ar: "نزهة أو وقت مع العائلة", cost: 300 },
  { id: "r4", emoji: "🎁", label: "Un petit cadeau", ar: "هدية صغيرة", cost: 400 },
  { id: "r5", emoji: "🏡", label: "Passer la nuit chez Papi", ar: "المبيت عند الجد", cost: 500 },
];
