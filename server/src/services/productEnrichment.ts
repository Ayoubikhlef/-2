/**
 * One-time catalog copy enrichment.
 *
 * The imported supplier CSV only contained a product name, so most catalog
 * entries had the product name repeated as their description and no specs.
 * This module derives accurate, category-aware Arabic/French/English copy and
 * factual specs from each product's own name. It never changes prices, stock,
 * images, SKUs, names or identifiers, and existing non-placeholder copy is
 * preserved.
 */

export interface LocalizedText {
  ar: string;
  fr: string;
  en: string;
}

export interface ProductSpec {
  label: LocalizedText;
  value: LocalizedText;
}

type Kind =
  | 'motherboard'
  | 'cpu'
  | 'ram'
  | 'storage'
  | 'monitor'
  | 'mouse'
  | 'keyboard'
  | 'headset'
  | 'microphone'
  | 'controller'
  | 'psu'
  | 'case'
  | 'cooling'
  | 'fan'
  | 'ups'
  | 'network'
  | 'speaker'
  | 'combo'
  | 'laptop'
  | 'printer'
  | 'stand'
  | 'thermal-paste'
  | 'chair'
  | 'dongle'
  | 'accessory';

export interface CatalogProductLike {
  id?: number;
  nameAr?: string;
  nameFr?: string;
  nameEn?: string;
  shortDescAr?: string;
  shortDescFr?: string;
  shortDescEn?: string;
  descAr?: string;
  descFr?: string;
  descEn?: string;
  brand?: string;
  specs?: ProductSpec[];
  seoKeywords?: string;
  category?: string;
  hidden?: boolean;
  [key: string]: unknown;
}

export interface CatalogEnrichmentResult {
  product: CatalogProductLike;
  changed: boolean;
  kind: Kind;
}

const LOC = (ar: string, fr: string, en: string): LocalizedText => ({ ar, fr, en });

const LABEL = {
  type: LOC('النوع', 'Type', 'Type'),
  brand: LOC('العلامة التجارية', 'Marque', 'Brand'),
  model: LOC('الطراز', 'Modèle', 'Model'),
  use: LOC('الاستخدام', 'Utilisation', 'Use'),
  socket: LOC('المقبس', 'Socket', 'Socket'),
  chipset: LOC('الشرائح', 'Chipset', 'Chipset'),
  memory: LOC('الذاكرة المدعومة', 'Mémoire supportée', 'Supported memory'),
  formFactor: LOC('الحجم', 'Format', 'Form factor'),
  wifi: LOC('الاتصال اللاسلكي', 'Connectivité sans fil', 'Wireless connectivity'),
  packaging: LOC('التغليف', 'Conditionnement', 'Packaging'),
  capacity: LOC('السعة', 'Capacité', 'Capacity'),
  frequency: LOC('التردد', 'Fréquence', 'Frequency'),
  generation: LOC('الجيل', 'Génération', 'Generation'),
  latency: LOC('التوقيت', 'Latence', 'Latency'),
  lighting: LOC('الإضاءة', 'Éclairage', 'Lighting'),
  interface: LOC('الواجهة', 'Interface', 'Interface'),
  readSpeed: LOC('سرعة القراءة', 'Vitesse de lecture', 'Read speed'),
  size: LOC('المقاس', 'Taille', 'Size'),
  resolution: LOC('الدقة', 'Résolution', 'Resolution'),
  refreshRate: LOC('معدل التحديث', 'Fréquence de rafraîchissement', 'Refresh rate'),
  panel: LOC('نوع اللوحة', 'Dalle', 'Panel'),
  responseTime: LOC('زمن الاستجابة', 'Temps de réponse', 'Response time'),
  curvature: LOC('التصميم', 'Design', 'Design'),
  hdr: LOC('HDR', 'HDR', 'HDR'),
  connection: LOC('الاتصال', 'Connexion', 'Connection'),
  dpi: LOC('الدقة القصوى', 'Résolution max', 'Max DPI'),
  polling: LOC('معدل الاستطلاع', 'Taux de sondage', 'Polling rate'),
  switches: LOC('المفاتيح', 'Switches', 'Switches'),
  surround: LOC('الصوت المحيط', 'Son surround', 'Surround sound'),
  polar: LOC('نوع الالتقاط', 'Type de captation', 'Pickup type'),
  wattage: LOC('القدرة', 'Puissance', 'Wattage'),
  efficiency: LOC('الكفاءة', 'Rendement', 'Efficiency'),
  modular: LOC('التصميم', 'Design', 'Design'),
  features: LOC('الميزات', 'Caractéristiques', 'Features'),
  fans: LOC('المراوح', 'Ventilateurs', 'Fans'),
  color: LOC('اللون', 'Couleur', 'Color'),
  radiator: LOC('حجم المشتت', 'Taille du radiateur', 'Radiator size'),
  display: LOC('الشاشة', 'Écran', 'Display'),
  blades: LOC('الشفرات', 'Pales', 'Blades'),
  technology: LOC('التقنية', 'Technologie', 'Technology'),
  standard: LOC('المعيار', 'Norme', 'Standard'),
  speedClass: LOC('فئة السرعة', 'Classe de débit', 'Speed class'),
  bluetooth: LOC('بلوتوث', 'Bluetooth', 'Bluetooth'),
  compatibility: LOC('التوافق', 'Compatibilité', 'Compatibility'),
};

const NOUNS: Record<Kind, LocalizedText> = {
  motherboard: LOC('لوحة أم', 'Carte mère', 'Motherboard'),
  cpu: LOC('معالج', 'Processeur', 'Processor'),
  ram: LOC('ذاكرة وصول عشوائي (RAM)', 'Mémoire RAM', 'RAM memory'),
  storage: LOC('وحدة تخزين', 'Unité de stockage', 'Storage drive'),
  monitor: LOC('شاشة', 'Écran', 'Monitor'),
  mouse: LOC('فأرة', 'Souris', 'Mouse'),
  keyboard: LOC('لوحة مفاتيح', 'Clavier', 'Keyboard'),
  headset: LOC('سماعة ألعاب', 'Casque gaming', 'Gaming headset'),
  microphone: LOC('ميكروفون', 'Microphone', 'Microphone'),
  controller: LOC('يد تحكم ألعاب', 'Manette de jeu', 'Gaming controller'),
  psu: LOC('مزود طاقة (PSU)', 'Bloc d’alimentation (PSU)', 'Power supply (PSU)'),
  case: LOC('صندوق كمبيوتر', 'Boîtier PC', 'PC case'),
  cooling: LOC('نظام تبريد', 'Refroidissement', 'Cooling system'),
  fan: LOC('مروحة تبريد', 'Ventilateur de boîtier', 'Case fan'),
  ups: LOC('مزود طاقة غير منقطع (UPS)', 'Onduleur (UPS)', 'UPS'),
  network: LOC('معدات شبكة', 'Équipement réseau', 'Network device'),
  speaker: LOC('مكبر صوت', 'Enceinte', 'Speaker'),
  combo: LOC('طقم ألعاب', 'Kit gaming', 'Gaming combo'),
  laptop: LOC('حاسوب محمول', 'Ordinateur portable', 'Laptop'),
  printer: LOC('طابعة', 'Imprimante', 'Printer'),
  stand: LOC('حامل لابتوب', 'Support pour ordinateur portable', 'Laptop stand'),
  'thermal-paste': LOC('معجون حراري', 'Pâte thermique', 'Thermal paste'),
  chair: LOC('كرسي', 'Chaise', 'Chair'),
  dongle: LOC('مستقبل لاسلكي (Dongle)', 'Récepteur sans fil (Dongle)', 'Wireless dongle'),
  accessory: LOC('ملحق تقني', 'Accessoire informatique', 'Tech accessory'),
};

const USAGE: Record<Kind, LocalizedText> = {
  motherboard: LOC('مناسبة لتجميع حاسوب مكتبي أو ألعاب مع دعم الترقية المستقبلية.', 'Idéale pour un PC bureautique ou gaming évolutif.', 'Ideal for an office or gaming PC build with room to upgrade.'),
  cpu: LOC('خيار قوي لتجميع حاسوب مكتبي أو ألعاب عالي الأداء.', 'Un choix solide pour un PC bureautique ou gaming performant.', 'A strong choice for a high-performance office or gaming PC.'),
  ram: LOC('مناسبة لترقية الأداء في الألعاب والعمل متعدد المهام.', 'Idéale pour améliorer les performances en jeu et en multitâche.', 'Ideal for better gaming and multitasking performance.'),
  storage: LOC('مناسبة لتسريع الإقلاع وتخزين الألعاب والملفات الكبيرة.', 'Idéale pour accélérer le démarrage et stocker jeux et fichiers.', 'Great for faster boot times and storing games and large files.'),
  monitor: LOC('مناسبة للألعاب والعمل اليومي بفضل دقة العرض وسرعة الاستجابة.', 'Adapté aux jeux et au travail quotidien grâce à sa réactivité.', 'Suitable for gaming and daily work with responsive display performance.'),
  mouse: LOC('مصممة للألعاب والاستعمال اليومي بدقة واستجابة ممتازة.', 'Conçue pour le jeu et l’usage quotidien avec précision et réactivité.', 'Built for gaming and everyday use with precise, responsive control.'),
  keyboard: LOC('مناسبة للألعاب والكتابة اليومية بإحساس استجابة دقيق.', 'Idéal pour le jeu et la frappe quotidienne avec une réponse précise.', 'Suitable for gaming and daily typing with responsive keystrokes.'),
  headset: LOC('مناسبة للألعاب والمكالمات والاستماع اليومي.', 'Adapté au gaming, aux appels et à l’écoute quotidienne.', 'Suitable for gaming, calls and everyday listening.'),
  microphone: LOC('مناسب للبث المباشر والتسجيل والمكالمات عبر الإنترنت.', 'Idéal pour le streaming, l’enregistrement et les appels en ligne.', 'Ideal for streaming, recording and online calls.'),
  controller: LOC('مناسبة لألعاب الكمبيوتر والتحكم المريح أثناء اللعب.', 'Offre un contrôle confortable pour vos sessions de jeu sur PC.', 'Offers comfortable control for PC gaming sessions.'),
  psu: LOC('مناسبة لتغذية تجميعات الكمبيوتر المكتبية والألعاب بشكل موثوق.', 'Assure une alimentation fiable de votre PC bureautique ou gaming.', 'Powers office and gaming PC builds reliably.'),
  case: LOC('مناسبة لتجميع حاسوب مكتبي أو ألعاب مع تهوية جيدة وتنظيم الكابلات.', 'Idéal pour un PC bureautique ou gaming avec une bonne ventilation.', 'Suitable for an office or gaming build with good airflow.'),
  cooling: LOC('تحافظ على درجات حرارة منخفضة وأداء مستقر أثناء العمل والألعاب.', 'Maintient des températures basses et des performances stables.', 'Keeps temperatures low and performance stable during work and gaming.'),
  fan: LOC('مناسبة لتحسين تهوية الصندوق والمحافظة على درجات حرارة متوازنة.', 'Idéal pour améliorer la ventilation du boîtier et stabiliser les températures.', 'Improves case airflow and helps keep temperatures balanced.'),
  ups: LOC('مناسبة لحماية الحاسوب والأجهزة الحساسة من انقطاع الكهرباء.', 'Protège votre PC et vos appareils sensibles contre les coupures de courant.', 'Protects your PC and sensitive devices from power cuts.'),
  network: LOC('مناسبة لتوسيع الشبكة وتحسين الاتصال بالإنترنت في المنزل أو المكتب.', 'Idéal pour étendre le réseau et améliorer la connexion Internet.', 'Great for extending a network and improving home or office connectivity.'),
  speaker: LOC('مناسبة للاستماع اليومي والمكالمات ومحتوى الوسائط.', 'Adapté à l’écoute quotidienne, aux appels et aux contenus multimédias.', 'Suitable for everyday listening, calls and media playback.'),
  combo: LOC('مناسبة للألعاب والاستعمال المكتبي اليومي.', 'Idéal pour le jeu et l’usage bureautique quotidien.', 'Suitable for gaming and everyday office use.'),
  laptop: LOC('مناسب للعمل والدراسة والاستعمال اليومي.', 'Adapté au travail, aux études et à l’usage quotidien.', 'Suitable for work, study and everyday use.'),
  printer: LOC('مناسبة للطباعة المكتبية اليومية.', 'Adapté à l’impression bureautique quotidienne.', 'Suitable for everyday office printing.'),
  stand: LOC('مناسبة لرفع اللابتوب وتحسين زاوية الرؤية والتبريد.', 'Permet de surélever le portable pour une meilleure ergonomie et ventilation.', 'Raises the laptop for better viewing ergonomics and airflow.'),
  'thermal-paste': LOC('مناسبة لتجميع وتحديث أنظمة التبريد في الحاسوب.', 'Idéal pour le montage et l’entretien d’un système de refroidissement.', 'Ideal for PC building and cooler maintenance.'),
  chair: LOC('مناسبة لجلسات العمل والألعاب الطويلة.', 'Adaptée aux longues sessions de travail et de jeu.', 'Suitable for long working and gaming sessions.'),
  dongle: LOC('مناسبة لتوصيل يد التحكم أو الأجهزة اللاسلكية المتوافقة.', 'Sert à connecter manette ou accessoires sans fil compatibles.', 'Used to connect compatible wireless controllers and accessories.'),
  accessory: LOC('مناسبة للاستعمال اليومي مع أجهزة الحاسوب والمكاتب.', 'Utilisé au quotidien avec vos équipements informatiques et bureautiques.', 'An everyday accessory for computer and office equipment.'),
};

const USE_SHORT: Record<Kind, LocalizedText> = {
  motherboard: LOC('لتجميع حاسوب مكتبي أو ألعاب قابل للترقية', 'PC bureautique ou gaming évolutif', 'Upgradable office or gaming PC build'),
  cpu: LOC('لتجميع حاسوب مكتبي أو ألعاب عالي الأداء', 'PC bureautique ou gaming performant', 'High-performance office or gaming PC'),
  ram: LOC('لتحسين أداء الألعاب وتعدد المهام', 'Jeux et multitâche plus fluides', 'Better gaming and multitasking'),
  storage: LOC('لتسريع الإقلاع وتخزين الملفات والألعاب', 'Démarrage rapide et stockage jeux/fichiers', 'Faster boot and game/file storage'),
  monitor: LOC('للألعاب والعمل اليومي', 'Jeux et travail quotidien', 'Gaming and daily work'),
  mouse: LOC('للألعاب والاستعمال اليومي', 'Jeux et usage quotidien', 'Gaming and everyday use'),
  keyboard: LOC('للألعاب والكتابة اليومية', 'Jeux et frappe quotidienne', 'Gaming and daily typing'),
  headset: LOC('للألعاب والمكالمات والاستماع اليومي', 'Jeux, appels et écoute quotidienne', 'Gaming, calls and daily listening'),
  microphone: LOC('للبث المباشر والتسجيل والمكالمات', 'Streaming, enregistrement et appels', 'Streaming, recording and calls'),
  controller: LOC('لألعاب الكمبيوتر والتحكم المريح', 'Jeux PC et contrôle confortable', 'PC gaming and comfortable control'),
  psu: LOC('لتغذية تجميعات المكتب والألعاب', 'Alimentation PC bureautique et gaming', 'Powers office and gaming PCs'),
  case: LOC('لتجميع حاسوب جيد التهوية', 'Boîtier PC bien ventilé', 'Well-ventilated PC build'),
  cooling: LOC('للحفاظ على حرارة منخفضة وأداء مستقر', 'Températures basses et performances stables', 'Low temperatures and stable performance'),
  fan: LOC('لتحسين تهوية الصندوق', 'Améliore la ventilation du boîtier', 'Improves case airflow'),
  ups: LOC('لحماية الأجهزة من انقطاع الكهرباء', 'Protège les appareils contre les coupures', 'Protects devices from power cuts'),
  network: LOC('لتوسيع الشبكة وتحسين الاتصال', 'Étend le réseau et améliore la connexion', 'Extends the network and improves connectivity'),
  speaker: LOC('للاستماع اليومي والمكالمات والوسائط', 'Écoute quotidienne, appels et médias', 'Everyday listening, calls and media'),
  combo: LOC('للألعاب والاستعمال المكتبي اليومي', 'Jeux et usage bureautique quotidien', 'Gaming and everyday office use'),
  laptop: LOC('للعمل والدراسة والاستعمال اليومي', 'Travail, études et usage quotidien', 'Work, study and everyday use'),
  printer: LOC('للطباعة المكتبية اليومية', 'Impression bureautique quotidienne', 'Everyday office printing'),
  stand: LOC('لرفع اللابتوب وتحسين الجلسة والتبريد', 'Surélève le portable pour ergonomie et ventilation', 'Raises the laptop for ergonomics and airflow'),
  'thermal-paste': LOC('لتجميع وصيانة أنظمة التبريد', 'Montage et entretien du refroidissement', 'Cooler assembly and maintenance'),
  chair: LOC('لجلسات العمل والألعاب الطويلة', 'Longues sessions de travail et de jeu', 'Long work and gaming sessions'),
  dongle: LOC('لتوصيل الأجهزة اللاسلكية المتوافقة', 'Connecte les appareils sans fil compatibles', 'Connects compatible wireless devices'),
  accessory: LOC('للاستعمال اليومي مع أجهزة الحاسوب', 'Usage quotidien avec vos équipements informatiques', 'Everyday use with computer equipment'),
};

const TYPE_HINTS: Record<Kind, RegExp> = {
  motherboard: /MOTHERBOARD|MOTHER\s*BOARD|\bMB\b|CARTE\s*M[ÈE]RE|لوحة أم/i,
  cpu: /\bCPU\b|PROCESSOR|PROCESSEUR|معالج|RYZEN|CORE\s+(?:I|ULTRA)/i,
  ram: /\bRAM\b|MEMORY|M[ÉE]MOIRE|ذاكرة|DDR[345]/i,
  storage: /\bSSD\b|\bHDD\b|\bNVME\b|M\.2|\bSSD\b|FLASH|DISQUE|HARD\s+DRIVE|\bUSB\s+DRIVE\b|وحدة تخزين|قرص/i,
  monitor: /MONITOR|ECRAN|ÉCRAN|SCREEN|شاشة/i,
  mouse: /\bMOUSE\b|SOURIS|فأرة|ماوس/i,
  keyboard: /KEYBOARD|CLAVIER|لوحة مفاتيح|MECHANICAL|MECANIQUE|MÉCANIQUE|(?:^|[^A-Z])HE(?![A-Z])|MAGNETIC|MAGNÉTIQUE/i,
  headset: /HEADSET|HEADPHONE|EARBUD|CASQUE|سماعة/i,
  microphone: /MICROPHONE|\bMIC\b|ميكروفون/i,
  controller: /CONTROLLER|GAMEPAD|MANETTE|يد تحكم/i,
  psu: /\bPSU\b|POWER\s+SUPPLY|ALIMENTATION|مزود طاقة/i,
  case: /\bCASE\b|BOITIER|BOÎTIER|\bTOWER\b|CHASSIS|صندوق/i,
  cooling: /COOLER|COOLING|REFROIDISSEMENT|تبريد|\bAIO\b|LIQUID|WATER/i,
  fan: /\bFANS?\b|VENTILATEUR|مروحة/i,
  ups: /\bUPS\b|ONDULEUR|مزود طاقة غير منقطع/i,
  network: /\bROUTER\b|ADAPTER|ADAPTATEUR|CARTE\s+R[ÉE]SEAU|راوتر|محول شبكة/i,
  speaker: /\bSPEAKER\b|ENCEINTE|مكبر صوت/i,
  combo: /\bCOMBO\b|طقم/i,
  laptop: /LAPTOP|NOTEBOOK|PORTABLE|حاسوب محمول/i,
  printer: /PRINTER|IMPRIMANTE|طابعة/i,
  stand: /\bSTAND\b|SUPPORT|حامل/i,
  'thermal-paste': /PASTE|P[ÂA]TE|معجون/i,
  chair: /\bCHAIR\b|CHAISE|كرسي/i,
  dongle: /\bDONGLE\b|R[ÉE]CEPTEUR|مستقبل/i,
  accessory: /ACCESSOIRE|ملحق/i,
};

const BRAND_RULES: Array<[RegExp, string]> = [
  [/\bASUS\b|\bROG\b|\bTUF\s*GAMING\b/i, 'ASUS'],
  [/\bMSI\b|\bMAG\b|\bMPG\b|\bMEG\b/i, 'MSI'],
  [/\bGIGABYTE\b|\bGIAGBYTE\b|\bGIGBAYTE\b|\bAORUS\b/i, 'Gigabyte'],
  [/\bASROCK\b/i, 'ASRock'],
  [/\bCOLORFUL\b/i, 'Colorful'],
  [/\bCORSAIR\b/i, 'Corsair'],
  [/\bG\.?\s*SKILL\b/i, 'G.Skill'],
  [/\bTEAMGROUP\b|\bT[- ]?FORCE\b/i, 'TeamGroup'],
  [/\bADATA\b/i, 'ADATA'],
  [/\bACER\b/i, 'Acer'],
  [/\bKINGSTON\b/i, 'Kingston'],
  [/\bSAMSUNG\b/i, 'Samsung'],
  [/\bSANDISK\b/i, 'SanDisk'],
  [/\bCRUCIAL\b/i, 'Crucial'],
  [/\bNETAC\b/i, 'Netac'],
  [/\bHIKSEMI\b/i, 'HIKSEMI'],
  [/\bSEAGATE\b/i, 'Seagate'],
  [/\bWESTERN\s+DIGITAL\b|\bWESTREN\s+DIGITAL\b|\bWD\d|\bWD\b/i, 'Western Digital'],
  [/\bKODAK\b/i, 'Kodak'],
  [/\bDAHUA\b/i, 'Dahua'],
  [/\bSIIX\b/i, 'SIIX'],
  [/\bMAGMA\b/i, 'Magma'],
  [/\bCUSU\b/i, 'CUSU'],
  [/\bAGI\b/i, 'AGI'],
  [/\bDEEPCOOL\b/i, 'DeepCool'],
  [/\bCOOLER\s*MASTER\b/i, 'Cooler Master'],
  [/\bLIAN\s*LI\b/i, 'Lian Li'],
  [/\bTHERMALTAKE\b/i, 'Thermaltake'],
  [/\bTHERMALRIGHT\b/i, 'Thermalright'],
  [/\bTHERMAL\s+GRIZZLY\b/i, 'Thermal Grizzly'],
  [/\bARCTIC\b/i, 'Arctic'],
  [/\bOCYPUS\b/i, 'Ocypus'],
  [/\bHYBROK\b/i, 'Hybrok'],
  [/\bRAIDMAX\b/i, 'Raidmax'],
  [/\bANTEC\b/i, 'Antec'],
  [/\bGAMDIAS\b/i, 'Gamdias'],
  [/\bGALAX\b/i, 'Galax'],
  [/\bTENDA\b/i, 'Tenda'],
  [/\bUGREEN\b/i, 'UGREEN'],
  [/\bNONAP\b/i, 'NONAP'],
  [/\bHAVIT\b/i, 'HAVIT'],
  [/\bLOGITECH\b/i, 'Logitech'],
  [/\bATTACK\s*SHARK\b/i, 'Attack Shark'],
  [/\bGRAVASTAR\b|GRAVASTAR/i, 'GravaStar'],
  [/\bATK\b/i, 'ATK'],
  [/\bGAMESIR\b/i, 'GameSir'],
  [/\bAJAZZ\b/i, 'AJAZZ'],
  [/\bAULA\b/i, 'Aula'],
  [/\bFURYCUBE\b/i, 'Furycube'],
  [/\bHYPERX\b/i, 'HyperX'],
  [/\bFIFINE\b/i, 'Fifine'],
  [/\bHOCO\b/i, 'Hoco'],
  [/\bMEETION\b/i, 'Meetion'],
  [/\bSPIRIT\s+OF\s+GAMER\b/i, 'Spirit of Gamer'],
  [/\bGAMER\s*STORM\b/i, 'DeepCool'],
  [/\bTRYX\b/i, 'TRYX'],
  [/\bKINGSPEC\b/i, 'KingSpec'],
  [/\bJUHOR\b/i, 'JUHOR'],
  [/\bFUXI\b/i, 'FUXI'],
  [/\bJUNGLE\s+LEOPARD\b/i, 'Jungle Leopard'],
  [/\bGEARMASTER\b/i, 'Gearmaster'],
  [/\bNOX\b/i, 'Nox'],
  [/\bICON\b/i, 'Icon'],
  [/\bUNOMAT\b/i, 'Unomat'],
  [/\bPLAY\s*4\b|\bPS4\b|\bPLAYSTATION\b/i, 'PlayStation'],
  [/\bCANON\b/i, 'Canon'],
  [/\bDELL\b/i, 'Dell'],
  [/\bAOC\b/i, 'AOC'],
  [/\bLG\b/i, 'LG'],
];

function detectBrand(name: string, kind: Kind): string {
  const upper = name.toUpperCase();
  if (kind === 'cpu') {
    if (/\bAMD\b|\bRYZEN\b/.test(upper)) return 'AMD';
    if (/\bINTEL\b|\bCORE\b|\bINTE\b/.test(upper)) return 'Intel';
  }
  for (const [pattern, brand] of BRAND_RULES) {
    if (pattern.test(name)) return brand;
  }
  return '';
}

function match(text: string, pattern: RegExp): string | null {
  const result = pattern.exec(text);
  return result && result[1] ? result[1] : null;
}

// Known motherboard chipsets sold in the catalog. The trailing lookahead keeps
// suffixed models (B760M, H610M, X870E) working while avoiding unrelated model
// numbers such as case H200 or cooler H150.
const CHIPSET_REGEX_SAFE = /\b(X870E|X870|X670E|X670|B850E|B850|B860|B840|B760|B660|B650E|B650|B550|B450|A620|A520|H610|H810|Z790|Z890|Z690|B560|H510)(?![0-9])/;

function isMotherboardName(u: string): boolean {
  if (/MOTHERBOARD|MOTHER\s*BOARD|\bMB\b|CARTE\s*M[ÈE]RE/.test(u)) return true;
  if (CHIPSET_REGEX_SAFE.test(u)) return true;
  if (/BATTLE-?AX|CROSSHAIR|TOMAHAWK|MORTAR|PHANTOM\s+GAMING|PG\s+LIGHTNING|MAXIMUS/.test(u)) return true;
  return false;
}

function detectKind(name: string, category: string): Kind {
  const u = name.toUpperCase();
  if (/LAPTOP\s+STAND/.test(u)) return 'stand';
  if (/THERMAL\s+PASTE|TERMAL\s+PASTE|THERMAL\s+GRIZZLY|ARCTIC\s+MX|KRYONAUT|KRYOUNAUT|معجون/.test(u)) return 'thermal-paste';

  // Explicit case names can contain model words like PANORAMA or STAGE that
  // are also used by liquid coolers, so honor the case wording first.
  if (/\bCASE\b|BOITIER|BOÎTIER|\bTOWER\b|CHASSIS|صندوق/.test(u)) return 'case';

  // Cooling models are sometimes imported under the monitors category, so
  // detect them before trusting the imported category.
  if (
    /WATER\s*COOL|WATERCOOL|WATTER\s*COOL|LIQUID\s*(?:CPU\s*)?COOL|CPU\s+COOLER|STOCK\s+COOLER|AIR\s*COOL|\bAIO\b|HYDRO\s*SHIFT|HYDROSHIFT|MYSTIQUE|WATERFORCE|PANORAMA|GALAHAD|MASTERLIQUID|RYUO|RYUJIN|^COOLER\b|\b(?:AG|AK)\s?(?:400|500|620|700)\b|\b(?:LQ|LM|LE|LT)[ _]?360\b/.test(u)
  ) return 'cooling';

  if (isMotherboardName(u)) return 'motherboard';
  if (category === 'printers' || /PRINTER|IMPRIMANTE|طابعة/.test(u)) return 'printer';
  if (category === 'laptops' || /LAPTOP|NOTEBOOK|PORTABLE|لابتوب|حاسوب محمول/.test(u)) return 'laptop';
  if (category === 'mice' || /\bMOUSE\b|\bSOURIS\b|MERCURY\s+X\b|ماوس|فأرة/.test(u)) return 'mouse';
  if (category === 'monitors') return 'monitor';
  if (/GLASS\s+EDITION|REVOLUTION[- ]?\d{2}/.test(u)) return 'case';
  if (/\bFANS?\b|UNI\s*FAN|PRISM\s*\d|PACK\s+FANS|مروحة/.test(u)) return 'fan';
  if (/\bUPS\b|ONDULEUR|ONDULEUIR|غير\s+منقطع/.test(u)) return 'ups';
  if (
    /\bPSU\b|POWER\s+SUPPLY|80\s*PLUS|80\+|\bTHOR\b|\bLOKI\b|\bA\d{3,4}(?:GS|GL|BN|G)\b|\bGLX\d{3,4}\b|\bPS\d{3,4}[A-Z]{0,2}\b|\b\d{3,4}\s*W(?:ATT|ATTS|G)?\b|TITANIUM|TITNIUM|مزود\s+طاقة/.test(u)
  ) return 'psu';
  if (/\bCHAIR\b|كرسي/.test(u)) return 'chair';
  if (/\bCOMBO\b/.test(u)) return 'combo';
  if (/\bROUTER\b|CARTE\s+RESEAU|USB\s+WIFI|WI-?FI.*ADAPTER|\bTENDA\b|\bTE6L\b|راوتر/.test(u)) return 'network';
  if (
    /\bMONITOR\b|ECRAN|ÉCRAN|\bSCREEN\b|ULTRAGEAR|\bAGON\b|\bPROART\s+PA\d|\bPG\d{2}|\bXG\d{2}|\bVG\d{2}|\bGS\d{2}|\bG\d{2}Q|\bB31H|\bG42E|\bG411A|\bGX79|\bGX70|\bG640|\bGS50F|\bU421A|\bAG276|\bPD49|\bPA27|\bPA32|\b274QF|\b276Q|شاشة/.test(u)
  ) return 'monitor';
  if (/\bKEYBOARD\b|\bCLAVIER\b|MECANIQUE|MÉCANIQUE|\b(?:R68HE|X68PRO|WIN\s*60HE|NK68|AK820|M68HE|R85\s*HE)\b|MERCURY\s+K1\b|MERCURY\s+V75\b|لوحة\s+مفاتيح/.test(u)) return 'keyboard';
  if (/HEADSET|HEADPHONE|EARBUD|CASQUE|ECOUTEURS|HYPERX\s+CLOUD|HAVIT\s+H20\d{2}|سماعة|سماعات/.test(u)) return 'headset';
  if (/MICROPHONE|MICRO\b|\bMIC\b|ميكروفون/.test(u)) return 'microphone';
  if (/\bSPEAKER\b|مكبر\s+صوت/.test(u)) return 'speaker';
  if (/CONTROLLER|GAMEPAD|MANETTE|GAMESIR\s+G\d|\bKALEID\b|يد\s+تحكم/.test(u)) return 'controller';
  if (/\bRAM\b|DDR[345]|MEMORY|VENGEANCE|VENGANCE|TRIDENT|FLARE\s+X5|SHADOW\s+III|UD200|UD848|\bFURY\b|T[- ]?FORCE|ذاكرة/.test(u)) return 'ram';
  if (/\bCPU\b|RYZEN|CORE\s+I[3579]|CORE\s+ULTRA|PROCESSOR|INTEL\s+I[3579]|INTE\s+CORE/.test(u)) return 'cpu';
  if (category === 'storage' || /\bSSD\b|\bHDD\b|\bNVME\b|M\.2|\bSATA\b|\bFLASH\b|USB\s+DRIVE|HARD\s+DRIVE|KINGSPEC|PM9C1B|\bNV\d{4}\b|SU680|C800A|قرص|وحدة\s+تخزين/.test(u)) return 'storage';
  if (category === 'networking') return 'network';
  if (/\bDONGLE\b|مستقبل\s+لاسلكي/.test(u)) return 'dongle';
  return 'accessory';
}

function socketForChipset(chipset: string): string {
  const c = chipset.toUpperCase();
  if (/^(?:X870|B850|B840|B650|A620|X670)/.test(c)) return 'AM5';
  if (/^(?:B550|B450|A520)/.test(c)) return 'AM4';
  if (/^(?:Z890|B860|H810)/.test(c)) return 'LGA1851';
  if (/^(?:Z790|B760|B660|H610|Z690)/.test(c)) return 'LGA1700';
  return '';
}

function formFactorFromName(u: string, allowModelSuffix = false): string {
  if (/\bE-ATX\b/.test(u)) return 'E-ATX';
  if (/\bMINI[- ]?ITX\b|\bITX\b/.test(u) || (allowModelSuffix && /\b[A-Z]\d{3}-I\b/.test(u))) return 'Mini-ITX';
  if (/\bMICRO[- ]?ATX\b|\bM-ATX\b|\bMATX\b/.test(u) || (allowModelSuffix && /\b[A-Z]\d{3}M\b/.test(u))) return 'Micro-ATX';
  if (/\bATX\b/.test(u)) return 'ATX';
  return '';
}

function cleanModel(name: string, kind: Kind): string {
  let value = name.trim();
  if (kind === 'cpu') {
    value = value.replace(/^\s*(?:CPU|CPI)\s+/i, '').replace(/\s+(?:BOX|TRAY|TRY|MPK|OEM)\s*$/i, '');
  }
  return value.trim();
}

function localized3(value: string): LocalizedText {
  return LOC(value, value, value);
}

function cleanLocalized(product: CatalogProductLike, keyBase: 'name' | 'shortDesc' | 'desc', lang: 'Ar' | 'Fr' | 'En'): string {
  return String((product as any)[`${keyBase}${lang}`] ?? '').trim();
}

function parsePairs(u: string): { module: number; count: number; index: number } | null {
  // "2x16GB" means 2 modules of 16GB; "16*2" means 16GB modules x 2.
  let m = /(\d{1,2})\s*[xX*×]\s*(\d{1,2})\s*GB\b/.exec(u);
  if (m) return { module: Number(m[2]), count: Number(m[1]), index: m.index };
  m = /(\d{1,2})\s*GB\s*[xX*×]\s*(\d{1,2})\b/.exec(u);
  if (m) return { module: Number(m[1]), count: Number(m[2]), index: m.index };
  m = /(\d{1,2})\s*[xX*×]\s*(\d{1,2})\b/.exec(u);
  if (m) return { module: Number(m[1]), count: Number(m[2]), index: m.index };
  return null;
}

function storageCapacity(u: string): string | null {
  const m = /(\d+(?:\.\d+)?)\s*(TB|TO|GB|GO)\b/i.exec(u);
  if (!m) return null;
  const unit = m[2].toUpperCase().startsWith('T') ? 'TB' : 'GB';
  return `${m[1]}${unit}`;
}

function monitorSize(u: string): string | null {
  let m = /(\d{2}(?:\.\d)?)\s*(?:''|″|”|"|POUCE|INCH|P\b)/i.exec(u);
  if (m && Number(m[1]) >= 15 && Number(m[1]) <= 57) return `${m[1]}"`;
  m = /\b(?:VG|GS|PA|PG|XG|PD|AG|GX|G|U|B)(2[1-9]|3[0-9]|49)[0-9A-Z]/.exec(u);
  if (m) return `${m[1]}"`;
  m = /(?:^|[^A-Z0-9])(2[1-9]|3[0-9]|49)([A-Z]{1,3})\d/.exec(u);
  if (m && !/^(?:HZ|MM|MS|GB|W|K)$/.test(m[2])) return `${m[1]}"`;
  m = /(?:^|[^A-Z0-9])(2[1-9]|3[0-9]|49)\d([A-Z]{1,4})(?![A-Z0-9])/.exec(u);
  if (m && !/^(?:HZ|MM|MS|GB|DPI|W|K)$/.test(m[2])) return `${m[1]}"`;
  return null;
}

function buildEnrichment(product: CatalogProductLike): { kind: Kind; brand: string; specs: ProductSpec[]; short: LocalizedText; desc: LocalizedText; seoKeywords: string } {
  const nameAr = String(product.nameAr || product.nameFr || product.nameEn || '').trim();
  const nameFr = String(product.nameFr || product.nameEn || nameAr).trim();
  const nameEn = String(product.nameEn || product.nameFr || nameAr).trim();
  const name = nameAr;
  const category = String(product.category || '').toLowerCase();
  const upper = name.toUpperCase();
  const kind = detectKind(name, category);
  const detectedBrand = detectBrand(name, kind);
  const brand = (String(product.brand || '').trim() || detectedBrand);
  const model = cleanModel(name, kind);
  const specs: ProductSpec[] = [];
  const facts: { ar: string[]; fr: string[]; en: string[] } = { ar: [], fr: [], en: [] };
  let titleNoun: LocalizedText = NOUNS[kind];

  const add = (
    label: LocalizedText,
    ar: string,
    fr: string = ar,
    en: string = ar,
    asFact = true,
  ) => {
    if (!ar || !fr || !en) return;
    specs.push({ label, value: LOC(ar, fr, en) });
    if (asFact) {
      facts.ar.push(ar);
      facts.fr.push(fr);
      facts.en.push(en);
    }
  };

  const addType = (ar: string, fr: string, en: string) => add(LABEL.type, ar, fr, en, false);
  const addBrand = (value: string) => {
    if (value) add(LABEL.brand, value, value, value, false);
  };

  if (kind === 'motherboard') {
    const chipset = match(upper, CHIPSET_REGEX_SAFE);
    const socket = chipset ? socketForChipset(chipset) : '';
    const memory = /\bDDR5\b/.test(upper)
      ? 'DDR5'
      : /\bDDR4\b|\bD4\b/.test(upper)
        ? 'DDR4'
        : socket === 'AM5' || socket === 'LGA1851'
          ? 'DDR5'
          : socket === 'AM4'
            ? 'DDR4'
            : '';
    const formFactor = formFactorFromName(upper, true);
    const wifi = match(upper, /WI-?FI\s*([567]E?)/) || match(upper, /WIFI\s*([567]E?)/);
    addType('لوحة أم (Motherboard)', 'Carte mère (Motherboard)', 'Motherboard');
    titleNoun = LOC('لوحة أم (Motherboard)', 'Carte mère', 'Motherboard');
    addBrand(brand);
    if (chipset) add(LABEL.chipset, chipset.replace(/-/g, '-'), chipset, chipset);
    if (socket) add(LABEL.socket, socket, socket, socket);
    if (memory) add(LABEL.memory, memory, memory, memory);
    if (formFactor) add(LABEL.formFactor, formFactor, formFactor, formFactor);
    if (wifi) add(LABEL.wifi, `Wi-Fi ${wifi}`, `Wi-Fi ${wifi}`, `Wi-Fi ${wifi}`);
    else if (/WIFI|WI-FI/.test(upper)) add(LABEL.wifi, 'Wi-Fi', 'Wi-Fi', 'Wi-Fi');
    else if (/\bAX\b/.test(upper)) add(LABEL.wifi, 'Wi-Fi', 'Wi-Fi', 'Wi-Fi');
  } else if (kind === 'cpu') {
    const ryzen = match(upper, /RYZEN\s*(?:[3579]\s*)?(\d{4}[A-Z0-9]*)/);
    let socket = '';
    if (ryzen) {
      const series = ryzen[0];
      socket = series === '3' || series === '5' ? 'AM4' : 'AM5';
    } else if (/CORE\s+ULTRA|ULTRA\s+[3579]|INTEL\s+ULTRA/.test(upper)) {
      socket = 'LGA1851';
    } else if (/\bI[3579][- ]?1[234]\d{2,3}/.test(upper)) {
      socket = 'LGA1700';
    }
    const packaging = match(upper, /\b(BOX|TRAY|MPK|OEM)\b/);
    addType('معالج (CPU)', 'Processeur (CPU)', 'Processor (CPU)');
    addBrand(brand);
    if (model && model.toUpperCase() !== 'CPU') add(LABEL.model, model, model, model, false);
    if (socket) add(LABEL.socket, socket, socket, socket);
    if (packaging) add(LABEL.packaging, packaging.toUpperCase(), packaging.toUpperCase(), packaging.toUpperCase());
    if (/\bUNLOCKED\b/.test(upper)) add(LABEL.features, 'مفتوح لكسر السرعة', 'Débloqué pour l’overclocking', 'Unlocked for overclocking');
  } else if (kind === 'ram') {
    const generation = match(upper, /\b(DDR[345])\b/);
    const pair = parsePairs(upper);
    const explicitGB = match(upper, /\b(\d{1,3})\s*GB\b/);
    let capacity = '';
    if (pair) {
      const total = pair.module * pair.count;
      capacity = `${total}GB (${pair.module}GB × ${pair.count})`;
    } else if (explicitGB) {
      capacity = `${explicitGB}GB`;
    }
    const frequency = match(upper, /\b(\d{4})\s*(?:MHZ|MT\/S)\b/i);
    const latency = match(upper, /\bCL\s*(\d{2})\b/i);
    addType('ذاكرة وصول عشوائي (RAM)', 'Mémoire RAM', 'RAM memory');
    addBrand(brand);
    if (capacity) add(LABEL.capacity, capacity, capacity, capacity);
    if (frequency) add(LABEL.frequency, `${frequency} MHz`, `${frequency} MHz`, `${frequency} MHz`);
    if (generation) add(LABEL.generation, generation, generation, generation);
    if (latency) add(LABEL.latency, `CL${latency}`, `CL${latency}`, `CL${latency}`);
    if (/\bRGB\b/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'storage') {
    const capacity = storageCapacity(upper);
    const isFlash = /FLASH|CL[ÉE]\s+USB|USB\s+DRIVE/.test(upper);
    const isHdd = /\bHDD\b|HARD\s+DRIVE|DISQUE\s+DUR/.test(upper);
    const isNvme = /NVME|M\.2|PCIE|GEN\s*[345]|PM9C1B/.test(upper);
    const gen = match(upper, /GEN\s*([345])(?![0-9])/) || match(upper, /PCIE\s*([345])/);
    const readSpeed = match(upper, /(\d{3,4})\s*MB\/S/i);
    const typeAr = isFlash ? 'فلاشة USB' : isHdd ? 'قرص صلب HDD' : isNvme ? 'قرص SSD NVMe' : /\bSSD\b/.test(upper) ? 'قرص SSD' : 'وحدة تخزين';
    const typeFr = isFlash ? 'Clé USB' : isHdd ? 'Disque dur HDD' : isNvme ? 'SSD NVMe' : /\bSSD\b/.test(upper) ? 'SSD' : 'Unité de stockage';
    const typeEn = isFlash ? 'USB flash drive' : isHdd ? 'HDD hard drive' : isNvme ? 'NVMe SSD' : /\bSSD\b/.test(upper) ? 'SSD' : 'Storage drive';
    addType(typeAr, typeFr, typeEn);
    titleNoun = LOC(typeAr, typeFr, typeEn);
    addBrand(brand);
    if (capacity) add(LABEL.capacity, capacity, capacity, capacity);
    if (isNvme && gen) add(LABEL.interface, `NVMe PCIe Gen${gen}`, `NVMe PCIe Gen${gen}`, `NVMe PCIe Gen${gen}`);
    else if (isNvme) add(LABEL.interface, 'NVMe', 'NVMe', 'NVMe');
    else if (isFlash) add(LABEL.interface, /\bUSB[- ]?C\b/.test(upper) ? 'USB-C / USB-A' : 'USB', /\bUSB[- ]?C\b/.test(upper) ? 'USB-C / USB-A' : 'USB', /\bUSB[- ]?C\b/.test(upper) ? 'USB-C / USB-A' : 'USB');
    else if (/SATA/.test(upper)) add(LABEL.interface, 'SATA III', 'SATA III', 'SATA III');
    if (readSpeed && !isHdd && !isFlash) add(LABEL.readSpeed, `${readSpeed} MB/s`, `${readSpeed} Mo/s`, `${readSpeed} MB/s`);
    if (/\bM\.2\b/.test(upper)) add(LABEL.formFactor, 'M.2 2280', 'M.2 2280', 'M.2 2280');
    else if (/\b2\.5|SATA\b/.test(upper)) add(LABEL.formFactor, '2.5 بوصة', '2.5 pouces', '2.5-inch');
    if (isFlash && /\bUSB[- ]?C\b/.test(upper)) add(LABEL.features, 'USB-C + USB-A', 'USB-C + USB-A', 'USB-C + USB-A');
  } else if (kind === 'monitor') {
    const size = monitorSize(upper);
    const resolution = /4K|UHD/.test(upper) ? '4K UHD' : /2K|QHD|WQHD/.test(upper) ? '2K QHD' : /FULL\s*HD|FHD|1080/.test(upper) ? 'Full HD' : '';
    const refresh = match(upper, /\b(\d{2,3})\s*HZ(?![A-Z])/i);
    const panel = /QD-OLED/.test(upper) ? 'QD-OLED' : /OLED/.test(upper) ? 'OLED' : /\bIPS\b/.test(upper) ? 'IPS' : /\bVA\b/.test(upper) ? 'VA' : '';
    const response = match(upper, /(?<![\d.,])(\d+(?:[.,]\d+)?)\s*MS\b/i);
    const curved = /CURVED|CURVE/.test(upper);
    const hdr = match(upper, /\bHDR\s*(400|500|600|1000|10)\b/);
    const gaming = /GAMING|ULTRAGEAR|AGON|STRIX|TUF|SWIFT|OLED|ODYSSEY/.test(upper);
    addType(gaming ? 'شاشة ألعاب' : 'شاشة', gaming ? 'Écran gaming' : 'Écran', gaming ? 'Gaming monitor' : 'Monitor');
    titleNoun = LOC(gaming ? 'شاشة ألعاب' : 'شاشة', gaming ? 'Écran gaming' : 'Écran', gaming ? 'Gaming monitor' : 'Monitor');
    addBrand(brand);
    if (size) add(LABEL.size, size, size, size);
    if (resolution) add(LABEL.resolution, resolution, resolution, resolution);
    if (refresh) add(LABEL.refreshRate, `${refresh} Hz`, `${refresh} Hz`, `${refresh} Hz`);
    if (panel) add(LABEL.panel, panel, panel, panel);
    if (response) add(LABEL.responseTime, `${response.toString().replace(',', '.')} ms`, `${response.toString().replace(',', '.')} ms`, `${response.toString().replace(',', '.')} ms`);
    if (curved) add(LABEL.curvature, 'شاشة منحنية', 'Écran incurvé', 'Curved screen');
    if (hdr) add(LABEL.hdr, `HDR${hdr}`, `HDR${hdr}`, `HDR${hdr}`);
    else if (/\bHDR\b/.test(upper)) add(LABEL.hdr, 'HDR', 'HDR', 'HDR');
    if (/FREESYNC/.test(upper)) add(LABEL.features, 'FreeSync', 'FreeSync', 'FreeSync');
  } else if (kind === 'mouse') {
    const wireless = /WIRELESS|TRI-MODE|TRI MODE|لاسلك/.test(upper);
    const dpi = match(upper, /\b(\d{3,5})\s*DPI\b/i);
    const polling = match(upper, /\b(\d+K)\s*POLLING/i);
    const gaming = /GAMING|ATTACK|GRAVASTAR|ATK|LOGITECH\s+G\d|HAVIT\s+MS\d/.test(upper);
    addType(gaming ? 'فأرة ألعاب' : 'فأرة', gaming ? 'Souris gaming' : 'Souris', gaming ? 'Gaming mouse' : 'Mouse');
    addBrand(brand);
    if (/TRI-MODE|TRI MODE/.test(upper)) add(LABEL.connection, 'ثلاثي الوضع', 'Tri-mode', 'Tri-mode');
    else if (wireless) add(LABEL.connection, 'لاسلكي', 'Sans fil', 'Wireless');
    else if (/WIRED|USB/.test(upper)) add(LABEL.connection, 'USB سلكي', 'USB filaire', 'Wired USB');
    if (dpi) add(LABEL.dpi, `${dpi} DPI`, `${dpi} DPI`, `${dpi} DPI`);
    if (polling) add(LABEL.polling, `${polling} Hz`, `${polling} Hz`, `${polling} Hz`);
    if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
    if (/ULTRA[- ]?LIGHT|ULTRALIGHT/.test(upper)) add(LABEL.features, 'خفيفة الوزن', 'Ultra-légère', 'Ultra-lightweight');
  } else if (kind === 'keyboard') {
    const semiMechanical = /SEMI[- ]?MECHANICAL|SEMI[- ]?MECANIQUE|SEMI[- ]?MÉCANIQUE/.test(upper);
    const mechanical = !semiMechanical && /MECHANICAL|MECANIQUE|MÉCANIQUE/.test(upper);
    const magnetic = /HALL\s+EFFECT|MAGNETIC|MAGNÉTIQUE|(?:^|[^A-Z])HE(?![A-Z])/.test(upper);
    const wireless = /WIRELESS|TRI-MODE|TRI MODE/.test(upper);
    const sw = match(upper, /\b(BLUE|RED|BROWN|BLACK)\s*SW(?:ITCH)?\b/) || (/\bBLUE\s+SWITCH/.test(upper) ? 'BLUE' : null);
    const typeAr = magnetic ? 'لوحة مفاتيح مغناطيسية' : semiMechanical ? 'لوحة مفاتيح شبه ميكانيكية' : mechanical ? 'لوحة مفاتيح ميكانيكية' : 'لوحة مفاتيح';
    const typeFr = magnetic ? 'Clavier magnétique' : semiMechanical ? 'Clavier semi-mécanique' : mechanical ? 'Clavier mécanique' : 'Clavier';
    const typeEn = magnetic ? 'Magnetic keyboard' : semiMechanical ? 'Semi-mechanical keyboard' : mechanical ? 'Mechanical keyboard' : 'Keyboard';
    addType(typeAr, typeFr, typeEn);
    addBrand(brand);
    if (wireless) add(LABEL.connection, /TRI-MODE|TRI MODE/.test(upper) ? 'ثلاثي الوضع' : 'لاسلكي', /TRI-MODE|TRI MODE/.test(upper) ? 'Tri-mode' : 'Sans fil', /TRI-MODE|TRI MODE/.test(upper) ? 'Tri-mode' : 'Wireless');
    else if (/USB|WIRED/.test(upper)) add(LABEL.connection, 'USB سلكي', 'USB filaire', 'Wired USB');
    if (magnetic) add(LABEL.switches, 'Hall Effect', 'Hall Effect', 'Hall Effect');
    else if (sw) add(LABEL.switches, sw === 'BLUE' ? 'Blue Switch' : sw === 'RED' ? 'Red Switch' : sw === 'BROWN' ? 'Brown Switch' : 'Black Switch', sw === 'BLUE' ? 'Blue Switch' : sw === 'RED' ? 'Red Switch' : sw === 'BROWN' ? 'Brown Switch' : 'Black Switch', sw === 'BLUE' ? 'Blue Switch' : sw === 'RED' ? 'Red Switch' : sw === 'BROWN' ? 'Brown Switch' : 'Black Switch');
    if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'headset') {
    addType('سماعة ألعاب', 'Casque gaming', 'Gaming headset');
    addBrand(brand);
    if (/TRI-MODE|TRI MODE/.test(upper)) add(LABEL.connection, 'ثلاثي الوضع', 'Tri-mode', 'Tri-mode');
    else if (/WIRELESS|BLUETOOTH/.test(upper)) add(LABEL.connection, 'لاسلكي', 'Sans fil', 'Wireless');
    else if (/7\.1/.test(upper)) add(LABEL.connection, 'USB 7.1', 'USB 7.1', 'USB 7.1');
    else if (/USB/.test(upper)) add(LABEL.connection, 'USB', 'USB', 'USB');
    else if (/3\.5/.test(upper)) add(LABEL.connection, '3.5 mm', '3.5 mm', '3.5 mm');
    else if (/WIRED|FILAIRE/.test(upper)) add(LABEL.connection, 'سلكي', 'Filaire', 'Wired');
    if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
    if (/7\.1/.test(upper)) add(LABEL.surround, 'صوت محيطي 7.1', 'Son surround 7.1', '7.1 surround sound');
  } else if (kind === 'microphone') {
    addType('ميكروفون', 'Microphone', 'Microphone');
    addBrand(brand);
    if (/CONDENSER|CONDENSATEUR|CONDENSATEUR/.test(upper)) add(LABEL.polar, 'مكثف (Condenser)', 'Condensateur', 'Condenser');
    if (/USB/.test(upper)) add(LABEL.connection, 'USB', 'USB', 'USB');
    if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'controller') {
    addType('يد تحكم ألعاب', 'Manette de jeu', 'Gaming controller');
    addBrand(brand);
    if (/WIRELESS|TRI-MODE|TRI MODE/.test(upper)) add(LABEL.connection, /TRI-MODE|TRI MODE/.test(upper) ? 'ثلاثي الوضع' : 'لاسلكي', /TRI-MODE|TRI MODE/.test(upper) ? 'Tri-mode' : 'Sans fil', /TRI-MODE|TRI MODE/.test(upper) ? 'Tri-mode' : 'Wireless');
    if (/PLAY\s*4|PS4|DUALSHOCK/.test(upper)) add(LABEL.compatibility, 'PlayStation 4 / PC', 'PlayStation 4 / PC', 'PlayStation 4 / PC');
  } else if (kind === 'psu') {
    const watt = match(upper, /(\d{3,4})\s*(?:W\b|WATT|WATTS)/i)
      || match(upper, /\b(?:AI|A|P|PF|PN|PM|PS)(\d{3,4})(?:[A-Z]{0,3})\b/i)
      || match(upper, /\b(?:GLX)(\d{3,4})\b/i)
      || match(upper, /(?:^|[^0-9])(\d{3,4})(?=[^0-9]|$)/);
    const efficiency = /TITANIUM|TITNIUM/.test(upper) ? '80 PLUS Titanium' : /PLATINUM/.test(upper) ? '80 PLUS Platinum' : /GOLD/.test(upper) ? '80 PLUS Gold' : /SILVER/.test(upper) ? '80 PLUS Silver' : /BRONZE/.test(upper) ? '80 PLUS Bronze' : /80\s*(?:PLUS|\+)/.test(upper) ? '80 PLUS' : '';
    const modular = /MODULAR|MODULAIRE/.test(upper);
    addType('مزود طاقة (PSU)', 'Bloc d’alimentation (PSU)', 'Power supply (PSU)');
    addBrand(brand);
    if (watt) add(LABEL.wattage, `${watt}W`, `${watt}W`, `${watt}W`);
    if (efficiency) add(LABEL.efficiency, efficiency, efficiency, efficiency);
    if (modular) add(LABEL.modular, 'Modular', 'Modulaire', 'Modular');
    if (/PCIE\s*5|PCIE5|ATX\s*3\.0/.test(upper)) add(LABEL.features, 'دعم PCIe 5.0 / ATX 3.0', 'Compatible PCIe 5.0 / ATX 3.0', 'PCIe 5.0 / ATX 3.0 ready');
  } else if (kind === 'case') {
    const noFans = /WITH\s+NO\s+FANS|NO\s+FANS/.test(upper);
    const fanCount = noFans ? '0' : match(upper, /(\d+)\s*[- ]?\s*(?:x\s*)?(?:RGB\s+)?(?:FANS?|F)\b/i);
    const formFactor = formFactorFromName(upper);
    const color = /\bWHITE\b/.test(upper) ? 'أبيض' : /\bBLACK\b/.test(upper) ? 'أسود' : '';
    const colorFr = /\bWHITE\b/.test(upper) ? 'Blanc' : /\bBLACK\b/.test(upper) ? 'Noir' : '';
    const colorEn = /\bWHITE\b/.test(upper) ? 'White' : /\bBLACK\b/.test(upper) ? 'Black' : '';
    addType('صندوق كمبيوتر (Case)', 'Boîtier PC (Case)', 'PC case');
    addBrand(brand);
    if (fanCount !== null) add(LABEL.fans, `${fanCount} مراوح`, `${fanCount} ventilateurs`, `${fanCount} fans`);
    if (formFactor) add(LABEL.formFactor, formFactor, formFactor, formFactor);
    if (color) add(LABEL.color, color, colorFr, colorEn);
    if (/ARGB/.test(upper)) add(LABEL.lighting, 'ARGB', 'ARGB', 'ARGB');
    else if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'cooling') {
    const liquid = /WATER|LIQUID|AIO|GALAHAD|HYDRO\s*SHIFT|HYDROSHIFT|PANORAMA|MYSTIQUE|RYUO|RYUJIN|WATERFORCE|LQ360|LM360|LT360|LE360|HL240|HL360|TH120|GL120|LC\s*II|LC\s*360|MASTERLIQUID|SLC\s*360|TRINITY/.test(upper);
    const radiator = liquid ? match(upper, /(?:^|[^0-9])(120|240|360)(?!\d)/) : null;
    const display = /OLED/.test(upper) ? 'OLED' : /LCD|DIGITAL|SCREEN|DISPLAY/.test(upper) ? 'LCD' : '';
    addType(liquid ? 'تبريد مائي AIO' : 'مبرد هوائي', liquid ? 'Refroidissement liquide AIO' : 'Ventilateur CPU', liquid ? 'AIO liquid cooler' : 'Air cooler');
    addBrand(brand);
    if (radiator) add(LABEL.radiator, `${radiator} mm`, `${radiator} mm`, `${radiator} mm`);
    if (display === 'OLED') add(LABEL.display, 'شاشة OLED', 'Écran OLED', 'OLED display');
    else if (display) add(LABEL.display, 'شاشة LCD / رقمية', 'Écran LCD / numérique', 'LCD / digital display');
    if (/ARGB/.test(upper)) add(LABEL.lighting, 'ARGB', 'ARGB', 'ARGB');
    else if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'fan') {
    const size = match(upper, /\b(120|140)\s*MM\b/) || match(upper, /\b(12|14)\s*CM\b/);
    const count = match(upper, /\b(\d{1,2})\s*(?:PCS|PIECES)\b/i);
    const reverse = /REVERSE|REVERSSE/.test(upper) && !/NON[\s-]*REVERS/.test(upper);
    addType('مروحة تبريد', 'Ventilateur de boîtier', 'Case fan');
    addBrand(brand);
    if (count) add(LABEL.capacity, `${count} قطع`, `${count} pièces`, `${count} pcs`);
    if (size) add(LABEL.size, `${size} mm`, `${size} mm`, `${size} mm`);
    if (reverse) add(LABEL.blades, 'شفرات معكوسة', 'Pales inversées', 'Reverse blades');
    if (/ARGB/.test(upper)) add(LABEL.lighting, 'ARGB', 'ARGB', 'ARGB');
    else if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'ups') {
    const capacity = match(upper, /(\d+(?:\.\d+)?)\s*(KVA|VA)\b/i)
      || match(upper, /\b(650|1000|1200|1500|2000|3000)\b/);
    const unit = /KVA/i.test(upper) ? 'kVA' : 'VA';
    const pureSine = /PURE\s+SINE/.test(upper);
    const lineInteractive = /LINE\s+INTERACTIVE/.test(upper);
    addType('مزود طاقة غير منقطع (UPS)', 'Onduleur (UPS)', 'UPS');
    addBrand(brand);
    if (capacity) add(LABEL.capacity, `${capacity} ${unit}`, `${capacity} ${unit}`, `${capacity} ${unit}`);
    if (pureSine) add(LABEL.technology, 'Pure Sine Wave', 'Pure Sine Wave', 'Pure Sine Wave');
    else if (lineInteractive) add(LABEL.technology, 'Line Interactive', 'Line Interactive', 'Line Interactive');
  } else if (kind === 'network') {
    const router = /ROUTER/.test(upper);
    const wifi = match(upper, /WI-?FI\s*([567]E?)/) || match(upper, /WIFI\s*([567]E?)/);
    const speedClass = match(upper, /\b(BE\d{4}|AX\d{4}|AC\d{3,4})\b/);
    const bluetooth = match(upper, /BLUETOOTH\s*(\d(?:\.\d)?)/);
    addType(router ? 'راوتر واي فاي' : 'محول شبكة', router ? 'Routeur Wi-Fi' : 'Adaptateur réseau', router ? 'Wi-Fi router' : 'Network adapter');
    addBrand(brand);
    if (wifi) add(LABEL.standard, `Wi-Fi ${wifi}`, `Wi-Fi ${wifi}`, `Wi-Fi ${wifi}`);
    if (speedClass) add(LABEL.speedClass, speedClass, speedClass, speedClass);
    if (bluetooth) add(LABEL.bluetooth, `Bluetooth ${bluetooth}`, `Bluetooth ${bluetooth}`, `Bluetooth ${bluetooth}`);
    if (/USB/.test(upper)) add(LABEL.interface, 'USB', 'USB', 'USB');
  } else if (kind === 'speaker') {
    const bt = /BT\b|BLUETOOTH/.test(upper);
    addType('مكبر صوت', 'Enceinte', 'Speaker');
    addBrand(brand);
    if (bt) add(LABEL.connection, 'بلوتوث', 'Bluetooth', 'Bluetooth');
    if (/USB/.test(upper)) add(LABEL.interface, 'USB', 'USB', 'USB');
    if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'combo') {
    addType('طقم ألعاب', 'Kit gaming', 'Gaming combo');
    addBrand(brand);
    if (/BLUE\s*SWITCH/.test(upper)) add(LABEL.switches, 'Blue Switch', 'Blue Switch', 'Blue Switch');
    if (/WIRELESS/.test(upper)) add(LABEL.connection, 'لاسلكي', 'Sans fil', 'Wireless');
    if (/RGB/.test(upper)) add(LABEL.lighting, 'RGB', 'RGB', 'RGB');
  } else if (kind === 'stand') {
    addType('حامل لابتوب', 'Support pour ordinateur portable', 'Laptop stand');
    addBrand(brand);
    const standModel = match(upper, /\b(LS-?\d{2,4})\b/);
    if (standModel) add(LABEL.model, standModel.toUpperCase(), standModel.toUpperCase(), standModel.toUpperCase(), false);
  } else if (kind === 'thermal-paste') {
    addType('معجون حراري', 'Pâte thermique', 'Thermal paste');
    addBrand(brand);
    const pasteModel = match(upper, /\b(KRYONAUT|MX-?\d|AERONAUT)\b/);
    if (pasteModel) add(LABEL.model, pasteModel, pasteModel, pasteModel, false);
  } else if (kind === 'laptop') {
    addType('حاسوب محمول', 'Ordinateur portable', 'Laptop');
    addBrand(brand);
  } else if (kind === 'printer') {
    addType('طابعة', 'Imprimante', 'Printer');
    addBrand(brand);
  } else if (kind === 'chair') {
    addType('كرسي', 'Chaise', 'Chair');
    addBrand(brand);
  } else if (kind === 'dongle') {
    addType('مستقبل لاسلكي (Dongle)', 'Récepteur sans fil (Dongle)', 'Wireless dongle');
    addBrand(brand);
  } else {
    addType('ملحق تقني', 'Accessoire informatique', 'Tech accessory');
    addBrand(brand);
    if (model) add(LABEL.model, model, model, model, false);
  }

  // Every entry gets at least a useful short use line and model fallback when a
  // sparse category (e.g. a cable or generic adapter) has few facts.
  add(LABEL.use, USE_SHORT[kind].ar, USE_SHORT[kind].fr, USE_SHORT[kind].en, false);
  if (specs.length < 3) {
    add(LABEL.model, name, name, name, false);
  }

  const noun = NOUNS[kind];
  const typePattern = TYPE_HINTS[kind];
  const hasTypeAr = typePattern.test(nameAr) || nameAr.includes(noun.ar);
  const hasTypeFr = typePattern.test(nameFr) || nameFr.includes(noun.fr);
  const hasTypeEn = typePattern.test(nameEn) || nameEn.includes(noun.en);
  const subjectAr = hasTypeAr ? nameAr : `${noun.ar} ${nameAr}`;
  const subjectFr = hasTypeFr ? nameFr : `${noun.fr} ${nameFr}`;
  const subjectEn = hasTypeEn ? nameEn : `${noun.en} ${nameEn}`;
  const shortAr = facts.ar.length ? `${subjectAr}: ${facts.ar.join('، ')}` : subjectAr;
  const shortFr = facts.fr.length ? `${subjectFr} : ${facts.fr.join(', ')}` : subjectFr;
  const shortEn = facts.en.length ? `${subjectEn}: ${facts.en.join(', ')}` : subjectEn;
  const descAr = `${shortAr}. ${USAGE[kind].ar} يمكن طلبه من AOS Tech Store في الجزائر مع إمكانية التوصيل.`;
  const descFr = `${shortFr}. ${USAGE[kind].fr} Disponible chez AOS Tech Store en Algérie avec possibilité de livraison.`;
  const descEn = `${shortEn}. ${USAGE[kind].en} Available at AOS Tech Store in Algeria with delivery.`;
  const seoKeywords = [
    name,
    `${noun.ar}${brand ? ` ${brand}` : ''}`,
    brand ? `${brand} الجزائر` : '',
    `سعر ${name} في الجزائر`,
    'AOS Tech Store',
  ].filter(Boolean).join('، ');

  return {
    kind,
    brand: detectedBrand || brand,
    specs,
    short: LOC(shortAr, shortFr, shortEn),
    desc: LOC(descAr, descFr, descEn),
    seoKeywords,
  };
}

function isPlaceholderCopy(value: string, names: string[]): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return names.some((name) => name && trimmed === name.trim());
}

/**
 * Enrich one catalog product without touching price, stock, images, SKU,
 * hidden state, names, id or linked products. Existing meaningful copy and
 * specs are kept; only placeholder/empty fields are filled.
 */
export function enrichCatalogProduct(product: CatalogProductLike): CatalogEnrichmentResult {
  if (!product || typeof product !== 'object') {
    return { product, changed: false, kind: 'accessory' };
  }

  if (product.hidden) {
    const kind = detectKind(String(product.nameAr || product.nameFr || product.nameEn || ''), String(product.category || '').toLowerCase());
    return { product, changed: false, kind };
  }

  const nameAr = String(product.nameAr || '').trim();
  const nameFr = String(product.nameFr || nameAr).trim();
  const nameEn = String(product.nameEn || nameAr).trim();
  const names = [nameAr, nameFr, nameEn].filter(Boolean);
  const built = buildEnrichment(product);
  const next: CatalogProductLike = { ...product };
  let changed = false;

  // Hand-written catalog entries (rich descriptions in every language) are
  // preserved exactly as authored, including their specs and short copy.
  const descIsRich = (key: 'descAr' | 'descFr' | 'descEn') =>
    !isPlaceholderCopy(cleanLocalized(product, 'desc', key === 'descAr' ? 'Ar' : key === 'descFr' ? 'Fr' : 'En'), names);
  if (descIsRich('descAr') && descIsRich('descFr') && descIsRich('descEn')) {
    return { product, changed: false, kind: built.kind };
  }

  if (!String(next.brand || '').trim() && built.brand) {
    next.brand = built.brand;
    changed = true;
  }

  const descKeys: Array<['descAr' | 'descFr' | 'descEn', 'ar' | 'fr' | 'en']> = [
    ['descAr', 'ar'],
    ['descFr', 'fr'],
    ['descEn', 'en'],
  ];
  for (const [key, lang] of descKeys) {
    const current = cleanLocalized(product, 'desc', lang === 'ar' ? 'Ar' : lang === 'fr' ? 'Fr' : 'En');
    if (isPlaceholderCopy(current, names)) {
      next[key] = built.desc[lang];
      changed = true;
    }
  }

  const shortKeys: Array<['shortDescAr' | 'shortDescFr' | 'shortDescEn', 'ar' | 'fr' | 'en']> = [
    ['shortDescAr', 'ar'],
    ['shortDescFr', 'fr'],
    ['shortDescEn', 'en'],
  ];
  for (const [key, lang] of shortKeys) {
    const current = cleanLocalized(product, 'shortDesc', lang === 'ar' ? 'Ar' : lang === 'fr' ? 'Fr' : 'En');
    if (isPlaceholderCopy(current, names)) {
      next[key] = built.short[lang];
      changed = true;
    }
  }

  if (!Array.isArray(product.specs) || product.specs.length === 0) {
    next.specs = built.specs;
    changed = true;
  }

  if (!String(product.seoKeywords || '').trim()) {
    next.seoKeywords = built.seoKeywords;
    changed = true;
  }

  return { product: next, changed, kind: built.kind };
}
