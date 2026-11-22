/* Contenu de l'appli : palier 1 « Survie ».
   Chaque phrase : id, zh (caractères simplifiés), py (une syllabe par caractère, séparées par des espaces),
   fr (sens), w (mot à mot : [caractères, pinyin, sens]).
   Les tons de 一 et 不 sont notés tels qu'on les prononce. */

const PALIERS = [
  { id: 1, nom: "Survie", niveau: "A1", description: "Te présenter, commander, payer, te déplacer, demander ton chemin." }
];

const SITUATIONS = [
  {
    id: "s1", nom: "Se présenter", hanzi: "我", couleur: "jade",
    phrases: [
      { id: "s1p1", zh: "你好！", py: "nǐ hǎo", fr: "Bonjour !",
        w: [["你好", "nǐ hǎo", "bonjour"]] },
      { id: "s1p2", zh: "我叫Axel。", py: "wǒ jiào Axel", fr: "Je m'appelle Axel.",
        w: [["我", "wǒ", "je"], ["叫", "jiào", "s'appeler"], ["Axel", "Axel", "Axel"]] },
      { id: "s1p3", zh: "你叫什么名字？", py: "nǐ jiào shén me míng zi", fr: "Comment tu t'appelles ?",
        w: [["你", "nǐ", "tu"], ["叫", "jiào", "s'appeler"], ["什么", "shénme", "quoi, quel"], ["名字", "míngzi", "nom"]] },
      { id: "s1p4", zh: "我是法国人。", py: "wǒ shì fǎ guó rén", fr: "Je suis français.",
        w: [["我", "wǒ", "je"], ["是", "shì", "être"], ["法国", "Fǎguó", "France"], ["人", "rén", "personne"]] },
      { id: "s1p5", zh: "你是哪国人？", py: "nǐ shì nǎ guó rén", fr: "Tu es de quel pays ?",
        w: [["你", "nǐ", "tu"], ["是", "shì", "être"], ["哪", "nǎ", "quel"], ["国", "guó", "pays"], ["人", "rén", "personne"]] },
      { id: "s1p6", zh: "很高兴认识你。", py: "hěn gāo xìng rèn shi nǐ", fr: "Enchanté de te connaître.",
        w: [["很", "hěn", "très"], ["高兴", "gāoxìng", "content"], ["认识", "rènshi", "connaître"], ["你", "nǐ", "toi"]] },
      { id: "s1p7", zh: "我在法国工作。", py: "wǒ zài fǎ guó gōng zuò", fr: "Je travaille en France.",
        w: [["我", "wǒ", "je"], ["在", "zài", "à, en"], ["法国", "Fǎguó", "France"], ["工作", "gōngzuò", "travailler"]] },
      { id: "s1p8", zh: "我学习中文。", py: "wǒ xué xí zhōng wén", fr: "J'apprends le chinois.",
        w: [["我", "wǒ", "je"], ["学习", "xuéxí", "étudier"], ["中文", "Zhōngwén", "chinois"]] },
      { id: "s1p9", zh: "我的中文不太好。", py: "wǒ de zhōng wén bú tài hǎo", fr: "Mon chinois n'est pas très bon.",
        w: [["我的", "wǒ de", "mon"], ["中文", "Zhōngwén", "chinois"], ["不太", "bú tài", "pas très"], ["好", "hǎo", "bon"]] },
      { id: "s1p10", zh: "请说慢一点。", py: "qǐng shuō màn yì diǎn", fr: "Parle plus lentement, s'il te plaît.",
        w: [["请", "qǐng", "s'il te plaît"], ["说", "shuō", "parler"], ["慢", "màn", "lent"], ["一点", "yìdiǎn", "un peu"]] },
      { id: "s1p11", zh: "谢谢！", py: "xiè xie", fr: "Merci !",
        w: [["谢谢", "xièxie", "merci"]] },
      { id: "s1p12", zh: "不客气。", py: "bú kè qi", fr: "De rien.",
        w: [["不", "bú", "ne pas"], ["客气", "kèqi", "faire des manières"]] },
      { id: "s1p13", zh: "再见！", py: "zài jiàn", fr: "Au revoir !",
        w: [["再", "zài", "de nouveau"], ["见", "jiàn", "voir"]] }
    ]
  },
  {
    id: "s2", nom: "Café et restaurant", hanzi: "吃", couleur: "corail",
    phrases: [
      { id: "s2p1", zh: "我要一杯咖啡。", py: "wǒ yào yì bēi kā fēi", fr: "Je voudrais un café.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["一杯", "yì bēi", "une tasse de"], ["咖啡", "kāfēi", "café"]],
        astuce: "杯 bēi sert à compter les boissons : 一杯茶 yì bēi chá, un thé." },
      { id: "s2p2", zh: "我要一杯茶。", py: "wǒ yào yì bēi chá", fr: "Je voudrais un thé.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["一杯", "yì bēi", "une tasse de"], ["茶", "chá", "thé"]] },
      { id: "s2p3", zh: "你要喝什么？", py: "nǐ yào hē shén me", fr: "Qu'est-ce que tu veux boire ?",
        w: [["你", "nǐ", "tu"], ["要", "yào", "vouloir"], ["喝", "hē", "boire"], ["什么", "shénme", "quoi"]] },
      { id: "s2p4", zh: "有菜单吗？", py: "yǒu cài dān ma", fr: "Vous avez un menu ?",
        w: [["有", "yǒu", "avoir"], ["菜单", "càidān", "menu"], ["吗", "ma", "(question)"]],
        astuce: "吗 ma à la fin transforme une phrase en question fermée (oui ou non)." },
      { id: "s2p5", zh: "我要这个。", py: "wǒ yào zhè ge", fr: "Je voudrais ça.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["这个", "zhège", "ceci"]] },
      { id: "s2p6", zh: "不要辣。", py: "bú yào là", fr: "Pas épicé, s'il vous plaît.",
        w: [["不要", "bú yào", "ne pas vouloir"], ["辣", "là", "épicé"]],
        astuce: "不 bù devient bú devant un 4e ton : 不要 bú yào." },
      { id: "s2p7", zh: "我不吃肉。", py: "wǒ bù chī ròu", fr: "Je ne mange pas de viande.",
        w: [["我", "wǒ", "je"], ["不", "bù", "ne pas"], ["吃", "chī", "manger"], ["肉", "ròu", "viande"]] },
      { id: "s2p8", zh: "买单！", py: "mǎi dān", fr: "L'addition !",
        w: [["买单", "mǎidān", "l'addition"]] },
      { id: "s2p9", zh: "很好吃！", py: "hěn hǎo chī", fr: "C'est très bon !",
        w: [["很", "hěn", "très"], ["好吃", "hǎochī", "bon (à manger)"]] },
      { id: "s2p10", zh: "请给我一杯水。", py: "qǐng gěi wǒ yì bēi shuǐ", fr: "Un verre d'eau, s'il vous plaît.",
        w: [["请", "qǐng", "s'il vous plaît"], ["给", "gěi", "donner"], ["我", "wǒ", "moi"], ["一杯", "yì bēi", "un verre de"], ["水", "shuǐ", "eau"]] },
      { id: "s2p11", zh: "可以刷卡吗？", py: "kě yǐ shuā kǎ ma", fr: "Je peux payer par carte ?",
        w: [["可以", "kěyǐ", "pouvoir"], ["刷卡", "shuākǎ", "payer par carte"], ["吗", "ma", "(question)"]] },
      { id: "s2p12", zh: "打包。", py: "dǎ bāo", fr: "À emporter.",
        w: [["打包", "dǎbāo", "emballer"]] },
      { id: "s2p13", zh: "几位？", py: "jǐ wèi", fr: "Combien de personnes ?",
        w: [["几", "jǐ", "combien"], ["位", "wèi", "(personnes, poli)"]] },
      { id: "s2p14", zh: "两位。", py: "liǎng wèi", fr: "Deux personnes.",
        w: [["两", "liǎng", "deux"], ["位", "wèi", "(personnes, poli)"]],
        astuce: "Pour compter « deux » objets ou personnes, on dit 两 liǎng, pas 二 èr." }
    ]
  },
  {
    id: "s3", nom: "Courses et paiement", hanzi: "钱", couleur: "ambre",
    phrases: [
      { id: "s3p1", zh: "多少钱？", py: "duō shao qián", fr: "C'est combien ?",
        w: [["多少", "duōshao", "combien"], ["钱", "qián", "argent"]] },
      { id: "s3p2", zh: "太贵了！", py: "tài guì le", fr: "C'est trop cher !",
        w: [["太", "tài", "trop"], ["贵", "guì", "cher"], ["了", "le", "(exclamation)"]] },
      { id: "s3p3", zh: "便宜一点吧。", py: "pián yi yì diǎn ba", fr: "Un peu moins cher, s'il vous plaît.",
        w: [["便宜", "piányi", "bon marché"], ["一点", "yìdiǎn", "un peu"], ["吧", "ba", "(suggestion)"]] },
      { id: "s3p4", zh: "我要两个。", py: "wǒ yào liǎng ge", fr: "J'en veux deux.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["两个", "liǎng ge", "deux"]] },
      { id: "s3p5", zh: "有没有大一点的？", py: "yǒu méi yǒu dà yì diǎn de", fr: "Vous en avez un plus grand ?",
        w: [["有没有", "yǒu méi yǒu", "est-ce qu'il y a"], ["大", "dà", "grand"], ["一点", "yìdiǎn", "un peu"], ["的", "de", "(celui)"]] },
      { id: "s3p6", zh: "我只是看看。", py: "wǒ zhǐ shì kàn kan", fr: "Je regarde seulement.",
        w: [["我", "wǒ", "je"], ["只是", "zhǐshì", "seulement"], ["看看", "kànkan", "jeter un œil"]] },
      { id: "s3p7", zh: "可以用微信支付吗？", py: "kě yǐ yòng wēi xìn zhī fù ma", fr: "Je peux payer avec WeChat ?",
        w: [["可以", "kěyǐ", "pouvoir"], ["用", "yòng", "utiliser"], ["微信", "Wēixìn", "WeChat"], ["支付", "zhīfù", "payer"], ["吗", "ma", "(question)"]] },
      { id: "s3p8", zh: "一共多少钱？", py: "yí gòng duō shao qián", fr: "Ça fait combien en tout ?",
        w: [["一共", "yígòng", "en tout"], ["多少", "duōshao", "combien"], ["钱", "qián", "argent"]] },
      { id: "s3p9", zh: "三十块。", py: "sān shí kuài", fr: "Trente yuans.",
        w: [["三十", "sānshí", "trente"], ["块", "kuài", "yuan (oral)"]] },
      { id: "s3p10", zh: "我要这个，不要那个。", py: "wǒ yào zhè ge bú yào nà ge", fr: "Je veux celui-ci, pas celui-là.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["这个", "zhège", "celui-ci"], ["不要", "bú yào", "ne pas vouloir"], ["那个", "nàge", "celui-là"]] },
      { id: "s3p11", zh: "在哪里付钱？", py: "zài nǎ lǐ fù qián", fr: "Où est-ce qu'on paie ?",
        w: [["在", "zài", "à"], ["哪里", "nǎlǐ", "où"], ["付钱", "fùqián", "payer"]] },
      { id: "s3p12", zh: "我要一个袋子。", py: "wǒ yào yí ge dài zi", fr: "Je voudrais un sac.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["一个", "yí ge", "un"], ["袋子", "dàizi", "sac"]] }
    ]
  },
  {
    id: "s4", nom: "Transports", hanzi: "车", couleur: "bleu",
    phrases: [
      { id: "s4p1", zh: "地铁站在哪里？", py: "dì tiě zhàn zài nǎ lǐ", fr: "Où est la station de métro ?",
        w: [["地铁站", "dìtiězhàn", "station de métro"], ["在", "zài", "se trouver"], ["哪里", "nǎlǐ", "où"]] },
      { id: "s4p2", zh: "我要去机场。", py: "wǒ yào qù jī chǎng", fr: "Je veux aller à l'aéroport.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["去", "qù", "aller"], ["机场", "jīchǎng", "aéroport"]] },
      { id: "s4p3", zh: "请到这个地址。", py: "qǐng dào zhè ge dì zhǐ", fr: "À cette adresse, s'il vous plaît.",
        w: [["请", "qǐng", "s'il vous plaît"], ["到", "dào", "jusqu'à"], ["这个", "zhège", "ce"], ["地址", "dìzhǐ", "adresse"]] },
      { id: "s4p4", zh: "一张票。", py: "yì zhāng piào", fr: "Un billet.",
        w: [["一张", "yì zhāng", "un (objet plat)"], ["票", "piào", "billet"]] },
      { id: "s4p5", zh: "到北京站多少钱？", py: "dào běi jīng zhàn duō shao qián", fr: "Combien jusqu'à la gare de Pékin ?",
        w: [["到", "dào", "jusqu'à"], ["北京站", "Běijīng Zhàn", "gare de Pékin"], ["多少", "duōshao", "combien"], ["钱", "qián", "argent"]] },
      { id: "s4p6", zh: "要多长时间？", py: "yào duō cháng shí jiān", fr: "Ça prend combien de temps ?",
        w: [["要", "yào", "falloir"], ["多长", "duō cháng", "combien de"], ["时间", "shíjiān", "temps"]] },
      { id: "s4p7", zh: "在这里停。", py: "zài zhè lǐ tíng", fr: "Arrêtez-vous ici.",
        w: [["在", "zài", "à"], ["这里", "zhèlǐ", "ici"], ["停", "tíng", "s'arrêter"]] },
      { id: "s4p8", zh: "我坐地铁。", py: "wǒ zuò dì tiě", fr: "Je prends le métro.",
        w: [["我", "wǒ", "je"], ["坐", "zuò", "prendre (un transport)"], ["地铁", "dìtiě", "métro"]] },
      { id: "s4p9", zh: "我打车。", py: "wǒ dǎ chē", fr: "Je prends un taxi.",
        w: [["我", "wǒ", "je"], ["打车", "dǎchē", "prendre un taxi"]] },
      { id: "s4p10", zh: "下一站是哪里？", py: "xià yí zhàn shì nǎ lǐ", fr: "Quelle est la prochaine station ?",
        w: [["下一站", "xià yí zhàn", "prochaine station"], ["是", "shì", "être"], ["哪里", "nǎlǐ", "où"]] },
      { id: "s4p11", zh: "在哪里换车？", py: "zài nǎ lǐ huàn chē", fr: "Où est-ce que je dois changer ?",
        w: [["在", "zài", "à"], ["哪里", "nǎlǐ", "où"], ["换车", "huànchē", "changer de ligne"]] },
      { id: "s4p12", zh: "火车几点出发？", py: "huǒ chē jǐ diǎn chū fā", fr: "Le train part à quelle heure ?",
        w: [["火车", "huǒchē", "train"], ["几点", "jǐ diǎn", "quelle heure"], ["出发", "chūfā", "partir"]] },
      { id: "s4p13", zh: "我要下车。", py: "wǒ yào xià chē", fr: "Je descends ici.",
        w: [["我", "wǒ", "je"], ["要", "yào", "vouloir"], ["下车", "xiàchē", "descendre"]] }
    ]
  },
  {
    id: "s5", nom: "Demander son chemin", hanzi: "路", couleur: "violet",
    phrases: [
      { id: "s5p1", zh: "请问，洗手间在哪里？", py: "qǐng wèn xǐ shǒu jiān zài nǎ lǐ", fr: "Excusez-moi, où sont les toilettes ?",
        w: [["请问", "qǐngwèn", "excusez-moi"], ["洗手间", "xǐshǒujiān", "toilettes"], ["在", "zài", "se trouver"], ["哪里", "nǎlǐ", "où"]] },
      { id: "s5p2", zh: "怎么走？", py: "zěn me zǒu", fr: "Comment on y va ?",
        w: [["怎么", "zěnme", "comment"], ["走", "zǒu", "marcher, aller"]] },
      { id: "s5p3", zh: "一直走。", py: "yì zhí zǒu", fr: "Allez tout droit.",
        w: [["一直", "yìzhí", "tout droit"], ["走", "zǒu", "marcher"]] },
      { id: "s5p4", zh: "往左拐。", py: "wǎng zuǒ guǎi", fr: "Tournez à gauche.",
        w: [["往", "wǎng", "vers"], ["左", "zuǒ", "gauche"], ["拐", "guǎi", "tourner"]] },
      { id: "s5p5", zh: "往右拐。", py: "wǎng yòu guǎi", fr: "Tournez à droite.",
        w: [["往", "wǎng", "vers"], ["右", "yòu", "droite"], ["拐", "guǎi", "tourner"]] },
      { id: "s5p6", zh: "远不远？", py: "yuǎn bu yuǎn", fr: "C'est loin ?",
        w: [["远", "yuǎn", "loin"], ["不", "bu", "ne pas"], ["远", "yuǎn", "loin"]],
        astuce: "« Adjectif + 不 + adjectif » forme une question : 远不远 ? = loin ou pas loin ?" },
      { id: "s5p7", zh: "很近。", py: "hěn jìn", fr: "C'est tout près.",
        w: [["很", "hěn", "très"], ["近", "jìn", "proche"]] },
      { id: "s5p8", zh: "我迷路了。", py: "wǒ mí lù le", fr: "Je suis perdu.",
        w: [["我", "wǒ", "je"], ["迷路", "mílù", "se perdre"], ["了", "le", "(changement)"]] },
      { id: "s5p9", zh: "附近有银行吗？", py: "fù jìn yǒu yín háng ma", fr: "Il y a une banque près d'ici ?",
        w: [["附近", "fùjìn", "à proximité"], ["有", "yǒu", "il y a"], ["银行", "yínháng", "banque"], ["吗", "ma", "(question)"]] },
      { id: "s5p10", zh: "在前面。", py: "zài qián miàn", fr: "C'est devant.",
        w: [["在", "zài", "se trouver"], ["前面", "qiánmiàn", "devant"]] },
      { id: "s5p11", zh: "你能帮我吗？", py: "nǐ néng bāng wǒ ma", fr: "Tu peux m'aider ?",
        w: [["你", "nǐ", "tu"], ["能", "néng", "pouvoir"], ["帮", "bāng", "aider"], ["我", "wǒ", "moi"], ["吗", "ma", "(question)"]] },
      { id: "s5p12", zh: "我找这个地方。", py: "wǒ zhǎo zhè ge dì fang", fr: "Je cherche cet endroit.",
        w: [["我", "wǒ", "je"], ["找", "zhǎo", "chercher"], ["这个", "zhège", "ce"], ["地方", "dìfang", "endroit"]] }
    ]
  },
  {
    id: "s6", nom: "L'heure et les rendez-vous", hanzi: "时", couleur: "jade",
    phrases: [
      { id: "s6p1", zh: "现在几点？", py: "xiàn zài jǐ diǎn", fr: "Quelle heure est-il ?",
        w: [["现在", "xiànzài", "maintenant"], ["几点", "jǐ diǎn", "quelle heure"]] },
      { id: "s6p2", zh: "现在三点半。", py: "xiàn zài sān diǎn bàn", fr: "Il est trois heures et demie.",
        w: [["现在", "xiànzài", "maintenant"], ["三点", "sān diǎn", "trois heures"], ["半", "bàn", "et demie"]] },
      { id: "s6p3", zh: "今天星期几？", py: "jīn tiān xīng qī jǐ", fr: "On est quel jour aujourd'hui ?",
        w: [["今天", "jīntiān", "aujourd'hui"], ["星期几", "xīngqī jǐ", "quel jour de la semaine"]] },
      { id: "s6p4", zh: "明天见！", py: "míng tiān jiàn", fr: "À demain !",
        w: [["明天", "míngtiān", "demain"], ["见", "jiàn", "voir"]] },
      { id: "s6p5", zh: "你什么时候有空？", py: "nǐ shén me shí hou yǒu kòng", fr: "Quand est-ce que tu es libre ?",
        w: [["你", "nǐ", "tu"], ["什么时候", "shénme shíhou", "quand"], ["有空", "yǒu kòng", "être libre"]] },
      { id: "s6p6", zh: "我们几点见？", py: "wǒ men jǐ diǎn jiàn", fr: "On se voit à quelle heure ?",
        w: [["我们", "wǒmen", "nous"], ["几点", "jǐ diǎn", "quelle heure"], ["见", "jiàn", "se voir"]] },
      { id: "s6p7", zh: "晚上七点可以吗？", py: "wǎn shang qī diǎn kě yǐ ma", fr: "Sept heures du soir, ça te va ?",
        w: [["晚上", "wǎnshang", "le soir"], ["七点", "qī diǎn", "sept heures"], ["可以", "kěyǐ", "possible"], ["吗", "ma", "(question)"]] },
      { id: "s6p8", zh: "没问题。", py: "méi wèn tí", fr: "Pas de problème.",
        w: [["没", "méi", "ne pas avoir"], ["问题", "wèntí", "problème"]] },
      { id: "s6p9", zh: "对不起，我迟到了。", py: "duì bu qǐ wǒ chí dào le", fr: "Désolé, je suis en retard.",
        w: [["对不起", "duìbuqǐ", "désolé"], ["我", "wǒ", "je"], ["迟到", "chídào", "être en retard"], ["了", "le", "(accompli)"]] },
      { id: "s6p10", zh: "我今天很忙。", py: "wǒ jīn tiān hěn máng", fr: "Je suis très occupé aujourd'hui.",
        w: [["我", "wǒ", "je"], ["今天", "jīntiān", "aujourd'hui"], ["很", "hěn", "très"], ["忙", "máng", "occupé"]] },
      { id: "s6p11", zh: "下个星期。", py: "xià ge xīng qī", fr: "La semaine prochaine.",
        w: [["下个", "xià ge", "prochain"], ["星期", "xīngqī", "semaine"]] },
      { id: "s6p12", zh: "我们改天吧。", py: "wǒ men gǎi tiān ba", fr: "Remettons ça à un autre jour.",
        w: [["我们", "wǒmen", "nous"], ["改天", "gǎitiān", "un autre jour"], ["吧", "ba", "(suggestion)"]] }
    ]
  },
  {
    id: "s7", nom: "Au travail", hanzi: "工", couleur: "bleu",
    phrases: [
      { id: "s7p1", zh: "我是销售助理。", py: "wǒ shì xiāo shòu zhù lǐ", fr: "Je suis assistant commercial.",
        w: [["我", "wǒ", "je"], ["是", "shì", "être"], ["销售", "xiāoshòu", "vente"], ["助理", "zhùlǐ", "assistant"]] },
      { id: "s7p2", zh: "我在一家食品公司工作。", py: "wǒ zài yì jiā shí pǐn gōng sī gōng zuò", fr: "Je travaille dans une entreprise agroalimentaire.",
        w: [["我", "wǒ", "je"], ["在", "zài", "dans"], ["一家", "yì jiā", "une (entreprise)"], ["食品", "shípǐn", "alimentaire"], ["公司", "gōngsī", "entreprise"], ["工作", "gōngzuò", "travailler"]] },
      { id: "s7p3", zh: "这是我的名片。", py: "zhè shì wǒ de míng piàn", fr: "Voici ma carte de visite.",
        w: [["这", "zhè", "ceci"], ["是", "shì", "être"], ["我的", "wǒ de", "mon"], ["名片", "míngpiàn", "carte de visite"]] },
      { id: "s7p4", zh: "很高兴和您合作。", py: "hěn gāo xìng hé nín hé zuò", fr: "Ravi de travailler avec vous.",
        w: [["很", "hěn", "très"], ["高兴", "gāoxìng", "content"], ["和", "hé", "avec"], ["您", "nín", "vous (poli)"], ["合作", "hézuò", "collaborer"]],
        astuce: "您 nín est la forme polie de 你 nǐ : à utiliser avec un client ou un supérieur." },
      { id: "s7p5", zh: "我们的产品很受欢迎。", py: "wǒ men de chǎn pǐn hěn shòu huān yíng", fr: "Nos produits sont très appréciés.",
        w: [["我们的", "wǒmen de", "nos"], ["产品", "chǎnpǐn", "produit"], ["很", "hěn", "très"], ["受欢迎", "shòu huānyíng", "apprécié"]] },
      { id: "s7p6", zh: "您有什么问题吗？", py: "nín yǒu shén me wèn tí ma", fr: "Vous avez des questions ?",
        w: [["您", "nín", "vous"], ["有", "yǒu", "avoir"], ["什么", "shénme", "quelque"], ["问题", "wèntí", "question"], ["吗", "ma", "(question)"]] },
      { id: "s7p7", zh: "我们开会吧。", py: "wǒ men kāi huì ba", fr: "Commençons la réunion.",
        w: [["我们", "wǒmen", "nous"], ["开会", "kāihuì", "tenir une réunion"], ["吧", "ba", "(suggestion)"]] },
      { id: "s7p8", zh: "请发邮件给我。", py: "qǐng fā yóu jiàn gěi wǒ", fr: "Envoyez-moi un e-mail, s'il vous plaît.",
        w: [["请", "qǐng", "s'il vous plaît"], ["发", "fā", "envoyer"], ["邮件", "yóujiàn", "e-mail"], ["给", "gěi", "à"], ["我", "wǒ", "moi"]] },
      { id: "s7p9", zh: "价格是多少？", py: "jià gé shì duō shao", fr: "Quel est le prix ?",
        w: [["价格", "jiàgé", "prix"], ["是", "shì", "être"], ["多少", "duōshao", "combien"]] },
      { id: "s7p10", zh: "我们可以谈一谈。", py: "wǒ men kě yǐ tán yi tán", fr: "On peut en discuter.",
        w: [["我们", "wǒmen", "nous"], ["可以", "kěyǐ", "pouvoir"], ["谈一谈", "tán yi tán", "discuter un peu"]] },
      { id: "s7p11", zh: "我明白了。", py: "wǒ míng bai le", fr: "J'ai compris.",
        w: [["我", "wǒ", "je"], ["明白", "míngbai", "comprendre"], ["了", "le", "(accompli)"]] },
      { id: "s7p12", zh: "辛苦了！", py: "xīn kǔ le", fr: "Merci pour ton travail !",
        w: [["辛苦", "xīnkǔ", "pénible, dur"], ["了", "le", "(accompli)"]],
        astuce: "辛苦了 se dit pour remercier quelqu'un de ses efforts, très courant au bureau." }
    ]
  },
  {
    id: "s8", nom: "Discussion légère", hanzi: "聊", couleur: "corail",
    phrases: [
      { id: "s8p1", zh: "今天天气很好。", py: "jīn tiān tiān qì hěn hǎo", fr: "Il fait beau aujourd'hui.",
        w: [["今天", "jīntiān", "aujourd'hui"], ["天气", "tiānqì", "météo"], ["很", "hěn", "très"], ["好", "hǎo", "bien"]] },
      { id: "s8p2", zh: "今天很冷。", py: "jīn tiān hěn lěng", fr: "Il fait froid aujourd'hui.",
        w: [["今天", "jīntiān", "aujourd'hui"], ["很", "hěn", "très"], ["冷", "lěng", "froid"]] },
      { id: "s8p3", zh: "周末你做什么？", py: "zhōu mò nǐ zuò shén me", fr: "Tu fais quoi ce week-end ?",
        w: [["周末", "zhōumò", "week-end"], ["你", "nǐ", "tu"], ["做", "zuò", "faire"], ["什么", "shénme", "quoi"]] },
      { id: "s8p4", zh: "我喜欢看电影。", py: "wǒ xǐ huan kàn diàn yǐng", fr: "J'aime regarder des films.",
        w: [["我", "wǒ", "je"], ["喜欢", "xǐhuan", "aimer"], ["看", "kàn", "regarder"], ["电影", "diànyǐng", "film"]] },
      { id: "s8p5", zh: "你喜欢做什么？", py: "nǐ xǐ huan zuò shén me", fr: "Qu'est-ce que tu aimes faire ?",
        w: [["你", "nǐ", "tu"], ["喜欢", "xǐhuan", "aimer"], ["做", "zuò", "faire"], ["什么", "shénme", "quoi"]] },
      { id: "s8p6", zh: "我也是。", py: "wǒ yě shì", fr: "Moi aussi.",
        w: [["我", "wǒ", "je"], ["也", "yě", "aussi"], ["是", "shì", "être"]] },
      { id: "s8p7", zh: "真的吗？", py: "zhēn de ma", fr: "C'est vrai ?",
        w: [["真的", "zhēn de", "vrai"], ["吗", "ma", "(question)"]] },
      { id: "s8p8", zh: "太好了！", py: "tài hǎo le", fr: "Super !",
        w: [["太", "tài", "trop"], ["好", "hǎo", "bien"], ["了", "le", "(exclamation)"]] },
      { id: "s8p9", zh: "你去过中国吗？", py: "nǐ qù guo zhōng guó ma", fr: "Tu es déjà allé en Chine ?",
        w: [["你", "nǐ", "tu"], ["去过", "qù guo", "être déjà allé"], ["中国", "Zhōngguó", "Chine"], ["吗", "ma", "(question)"]],
        astuce: "过 guo après un verbe indique une expérience passée : 去过 = être déjà allé." },
      { id: "s8p10", zh: "我很想去中国。", py: "wǒ hěn xiǎng qù zhōng guó", fr: "J'ai très envie d'aller en Chine.",
        w: [["我", "wǒ", "je"], ["很", "hěn", "très"], ["想", "xiǎng", "avoir envie"], ["去", "qù", "aller"], ["中国", "Zhōngguó", "Chine"]] },
      { id: "s8p11", zh: "你最近怎么样？", py: "nǐ zuì jìn zěn me yàng", fr: "Comment ça va en ce moment ?",
        w: [["你", "nǐ", "tu"], ["最近", "zuìjìn", "ces temps-ci"], ["怎么样", "zěnmeyàng", "comment"]] },
      { id: "s8p12", zh: "还不错。", py: "hái bú cuò", fr: "Pas mal.",
        w: [["还", "hái", "plutôt"], ["不错", "búcuò", "pas mal"]] }
    ]
  }
];

/* Dialogues : une scène par situation.
   Une réplique « pnj » parle, puis tu choisis parmi des réponses ; ok:true = la bonne.
   Une réponse peut renvoyer à une phrase par son id (ref). */
const DIALOGUES = {
  s1: {
    titre: "Rencontre au bureau", contexte: "Une collègue chinoise vient se présenter.", pnj: "王",
    tours: [
      { pnj: { zh: "你好！我叫王丽。你叫什么名字？", py: "nǐ hǎo wǒ jiào wáng lì nǐ jiào shén me míng zi", fr: "Bonjour ! Je m'appelle Wang Li. Comment tu t'appelles ?" },
        choix: [{ ref: "s1p2", ok: true }, { ref: "s1p4" }, { ref: "s1p11" }] },
      { pnj: { zh: "你是哪国人？", py: "nǐ shì nǎ guó rén", fr: "Tu es de quel pays ?" },
        choix: [{ ref: "s1p4", ok: true }, { ref: "s6p4" }, { ref: "s2p2" }] },
      { pnj: { zh: "你的中文很好！", py: "nǐ de zhōng wén hěn hǎo", fr: "Ton chinois est très bon !" },
        choix: [{ ref: "s1p9", ok: true }, { ref: "s3p1" }, { ref: "s5p8" }] }
    ]
  },
  s2: {
    titre: "Commander un café", contexte: "Tu entres dans un café. Le serveur te parle.", pnj: "服",
    tours: [
      { pnj: { zh: "你好！你要喝什么？", py: "nǐ hǎo nǐ yào hē shén me", fr: "Bonjour ! Qu'est-ce que tu veux boire ?" },
        choix: [{ ref: "s2p1", ok: true }, { ref: "s1p2" }, { ref: "s3p1" }] },
      { pnj: { zh: "好的，还要别的吗？", py: "hǎo de hái yào bié de ma", fr: "D'accord. Autre chose ?" },
        choix: [{ zh: "不要，谢谢。", py: "bú yào xiè xie", fr: "Non, merci.", ok: true }, { ref: "s5p4" }, { ref: "s6p1" }] },
      { pnj: { zh: "一共二十块。", py: "yí gòng èr shí kuài", fr: "Ça fait vingt yuans en tout." },
        choix: [{ ref: "s2p11", ok: true }, { ref: "s8p6" }, { ref: "s5p7" }] }
    ]
  },
  s3: {
    titre: "Au marché", contexte: "Tu flânes devant un stand. La vendeuse t'interpelle.", pnj: "卖",
    tours: [
      { pnj: { zh: "你好，你想买什么？", py: "nǐ hǎo nǐ xiǎng mǎi shén me", fr: "Bonjour, qu'est-ce que tu veux acheter ?" },
        choix: [{ ref: "s3p6", ok: true }, { ref: "s4p8" }, { ref: "s2p7" }] },
      { pnj: { zh: "这个很好，很便宜。", py: "zhè ge hěn hǎo hěn pián yi", fr: "Celui-ci est bien, et pas cher." },
        choix: [{ ref: "s3p1", ok: true }, { ref: "s7p11" }, { ref: "s1p13" }] },
      { pnj: { zh: "一百块。", py: "yì bǎi kuài", fr: "Cent yuans." },
        choix: [{ zh: "太贵了！便宜一点吧。", py: "tài guì le pián yi yì diǎn ba", fr: "C'est trop cher ! Un peu moins cher ?", ok: true }, { ref: "s1p6" }, { ref: "s6p11" }] }
    ]
  },
  s4: {
    titre: "En taxi", contexte: "Tu montes dans un taxi.", pnj: "司",
    tours: [
      { pnj: { zh: "你好，去哪里？", py: "nǐ hǎo qù nǎ lǐ", fr: "Bonjour, vous allez où ?" },
        choix: [{ ref: "s4p2", ok: true }, { ref: "s2p2" }, { ref: "s8p12" }] },
      { pnj: { zh: "好的，上车吧。", py: "hǎo de shàng chē ba", fr: "D'accord, montez." },
        choix: [{ ref: "s4p6", ok: true }, { ref: "s1p13" }, { ref: "s1p4" }] },
      { pnj: { zh: "四十分钟。", py: "sì shí fēn zhōng", fr: "Quarante minutes." },
        choix: [{ zh: "好的，谢谢。", py: "hǎo de xiè xie", fr: "D'accord, merci.", ok: true }, { ref: "s2p6" }, { ref: "s5p8" }] }
    ]
  },
  s5: {
    titre: "Perdu en ville", contexte: "Un passant voit que tu cherches ton chemin.", pnj: "人",
    tours: [
      { pnj: { zh: "你好，需要帮忙吗？", py: "nǐ hǎo xū yào bāng máng ma", fr: "Bonjour, tu as besoin d'aide ?" },
        choix: [{ ref: "s5p8", ok: true }, { ref: "s3p4" }, { ref: "s6p4" }] },
      { pnj: { zh: "你去哪里？", py: "nǐ qù nǎ lǐ", fr: "Tu vas où ?" },
        choix: [{ ref: "s4p1", ok: true }, { ref: "s8p4" }, { ref: "s6p8" }] },
      { pnj: { zh: "一直走，然后往右拐。", py: "yì zhí zǒu rán hòu wǎng yòu guǎi", fr: "Va tout droit, puis tourne à droite." },
        choix: [{ ref: "s5p6", ok: true }, { ref: "s2p5" }, { ref: "s1p3" }] },
      { pnj: { zh: "不远，很近。", py: "bù yuǎn hěn jìn", fr: "Pas loin, c'est tout près." },
        choix: [{ ref: "s1p11", ok: true }, { ref: "s2p8" }, { ref: "s6p10" }] }
    ]
  },
  s6: {
    titre: "Fixer un rendez-vous", contexte: "Un ami veut te voir cette semaine.", pnj: "友",
    tours: [
      { pnj: { zh: "你什么时候有空？", py: "nǐ shén me shí hou yǒu kòng", fr: "Quand est-ce que tu es libre ?" },
        choix: [{ zh: "明天晚上有空。", py: "míng tiān wǎn shang yǒu kòng", fr: "Demain soir, je suis libre.", ok: true }, { ref: "s7p1" }, { ref: "s3p1" }] },
      { pnj: { zh: "我们几点见？", py: "wǒ men jǐ diǎn jiàn", fr: "On se voit à quelle heure ?" },
        choix: [{ ref: "s6p7", ok: true }, { ref: "s5p4" }, { ref: "s2p7" }] },
      { pnj: { zh: "没问题，明天见！", py: "méi wèn tí míng tiān jiàn", fr: "Pas de problème, à demain !" },
        choix: [{ ref: "s6p4", ok: true }, { ref: "s1p1" }, { ref: "s3p2" }] }
    ]
  },
  s7: {
    titre: "Premier rendez-vous client", contexte: "Tu rencontres un client sur un salon professionnel.", pnj: "李",
    tours: [
      { pnj: { zh: "您好，我是李经理。", py: "nín hǎo wǒ shì lǐ jīng lǐ", fr: "Bonjour, je suis M. Li, le directeur." },
        choix: [{ zh: "您好！这是我的名片。", py: "nín hǎo zhè shì wǒ de míng piàn", fr: "Bonjour ! Voici ma carte de visite.", ok: true }, { ref: "s5p8" }, { ref: "s2p8" }] },
      { pnj: { zh: "你在哪家公司工作？", py: "nǐ zài nǎ jiā gōng sī gōng zuò", fr: "Dans quelle entreprise travailles-tu ?" },
        choix: [{ ref: "s7p2", ok: true }, { ref: "s4p8" }, { ref: "s8p2" }] },
      { pnj: { zh: "很好！我们可以谈一谈。", py: "hěn hǎo wǒ men kě yǐ tán yi tán", fr: "Très bien ! On peut en discuter." },
        choix: [{ ref: "s7p4", ok: true }, { ref: "s8p12" }, { ref: "s4p7" }] }
    ]
  },
  s8: {
    titre: "Pause café entre collègues", contexte: "Un collègue engage la conversation.", pnj: "同",
    tours: [
      { pnj: { zh: "你最近怎么样？", py: "nǐ zuì jìn zěn me yàng", fr: "Comment ça va en ce moment ?" },
        choix: [{ ref: "s8p12", ok: true }, { ref: "s4p4" }, { ref: "s2p5" }] },
      { pnj: { zh: "周末你做什么？", py: "zhōu mò nǐ zuò shén me", fr: "Tu fais quoi ce week-end ?" },
        choix: [{ zh: "我看电影。", py: "wǒ kàn diàn yǐng", fr: "Je regarde un film.", ok: true }, { ref: "s5p5" }, { ref: "s4p2" }] },
      { pnj: { zh: "我也喜欢看电影！", py: "wǒ yě xǐ huan kàn diàn yǐng", fr: "Moi aussi, j'aime les films !" },
        choix: [{ zh: "真的吗？太好了！", py: "zhēn de ma tài hǎo le", fr: "C'est vrai ? Super !", ok: true }, { ref: "s6p12" }, { ref: "s3p9" }] }
    ]
  }
};
