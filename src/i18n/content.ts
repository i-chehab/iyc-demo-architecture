import type { RoomId } from "@/lib/villa";

export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);

export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

export const IYC_URL = "https://iyc.global/";

export type RenderId = "hero_day" | "hero_night" | "courtyard" | "living" | "suite" | "aerial" | "terrace" | "detail";

interface RoomCopy {
  name: string;
  line: string;
  body: string;
  orientation: string;
  palette: string;
}

export interface Dict {
  meta: { title: string; description: string; ogAlt: string };
  skip: string;
  brand: { name: string; tagline: string };
  nav: { project: string; explore: string; plan: string; gallery: string; studio: string; inquire: string; label: string };
  switchTo: { label: string; href: string; lang: Locale };
  badge: string;
  disclaimer: string;
  hero: { kicker: string; title: string; lede: string; ctaExplore: string; ctaPlan: string; caption: string; alt: string };
  project: {
    label: string;
    heading: string;
    intro: string;
    principles: { title: string; body: string }[];
    facts: { area: string; levels: string; spaces: string; pool: string; unit: string; levelsValue: string };
    factsNote: string;
  };
  explore: {
    label: string;
    heading: string;
    intro: string;
    exterior: string;
    day: string;
    night: string;
    timeLabel: string;
    zoomLabel: string;
    zoomIn: string;
    zoomOut: string;
    cutaway: string;
    roomsLabel: string;
    loading: string;
    loadFailed: string;
    retry: string;
    interact: string;
    release: string;
    controlsTitle: string;
    controls: string[];
    canvasLabel: string;
    fallbackTitle: string;
    fallbackBody: string;
    area: string;
    level: { L0: string; L1: string };
    orientation: string;
    palette: string;
    showPlan: string;
    exteriorLine: string;
    exteriorBody: string;
    textAltTitle: string;
    textAlt: string;
  };
  rooms: Record<RoomId, RoomCopy>;
  plan: {
    label: string;
    heading: string;
    intro: string;
    ground: string;
    upper: string;
    levelsLabel: string;
    north: string;
    scale: string;
    disclaimer: string;
    legend: { glass: string; door: string; opening: string; tree: string; water: string };
    showIn3d: string;
    planLabel: string;
    footprint: string;
  };
  materials: { label: string; heading: string; intro: string; items: { name: string; note: string; color: string }[] };
  gallery: {
    label: string;
    heading: string;
    intro: string;
    items: Record<RenderId, { title: string; caption: string }>;
    open: string;
    close: string;
    prev: string;
    next: string;
    note: string;
  };
  studio: { label: string; heading: string; body: string[]; values: { k: string; v: string }[] };
  inquiry: { label: string; heading: string; body: string; cta: string; note: string };
  footer: { line: string; credits: string; top: string; licenses: string };
}

const en: Dict = {
  meta: {
    title: "Villa Rawda — Atelier Nawra · IYC concept demo",
    description:
      "An interactive architectural concept: a fictional courtyard villa in warm limestone and oiled timber, explorable in 3D with room views, day and night light and a schematic plan. An IYC demonstration, not a real property.",
    ogAlt: "Concept render of a low limestone and timber villa beside a long pool, olive trees in the foreground.",
  },
  skip: "Skip to content",
  brand: { name: "Atelier Nawra", tagline: "Architecture & landscape — a fictional studio" },
  nav: {
    project: "Project",
    explore: "Explore",
    plan: "Plan",
    gallery: "Gallery",
    studio: "Studio",
    inquire: "Inquire",
    label: "Primary",
  },
  switchTo: { label: "العربية", href: "/ar/", lang: "ar" },
  badge: "IYC concept demo",
  disclaimer:
    "Atelier Nawra and its projects — Villa Rawda, Dar Sahel and Bustan Pavilion — are fictional, created by IYC as a design demonstration. This is not a property listing, not a certified floor plan and not a buildable engineering design.",
  hero: {
    kicker: "Concept house · Fictional site · 2026",
    title: "Villa Rawda",
    lede: "A courtyard house of warm limestone and oiled timber, arranged around an olive tree and a single line of water.",
    ctaExplore: "Explore the model",
    ctaPlan: "Read the plan",
    caption: "Fig. 01 — South-west view across the pool terrace. Procedural concept render.",
    alt: "Concept render: a low limestone villa with a timber-clad upper volume, a long pool and olive trees under a pale sky.",
  },
  project: {
    label: "01 — Project",
    heading: "A house that keeps the afternoon out and lets the garden in.",
    intro:
      "Villa Rawda is a study in restraint. Three low limestone wings enclose a courtyard that opens south to the pool; a single timber volume rests above, shaded by vertical louvres. Nothing is decorative that is not also doing work against the sun.",
    principles: [
      {
        title: "Stone that holds the cool",
        body: "Deep limestone walls close the house to the north and west. They take in the day's heat slowly and give it back after dark.",
      },
      {
        title: "Timber that filters light",
        body: "Oiled timber louvres and a slatted pergola turn hard midday sun into moving bands of shade across floors and faces.",
      },
      {
        title: "A garden at the centre",
        body: "Every principal room opens to the courtyard, its two olive trees and a narrow rill that draws the eye — and the water — to the pool.",
      },
    ],
    facts: {
      area: "Interior area",
      levels: "Levels",
      spaces: "Spaces",
      pool: "Pool",
      unit: "m²",
      levelsValue: "Ground + 1",
    },
    factsNote: "Indicative figures calculated from the concept model. Not surveyed, not certified.",
  },
  explore: {
    label: "02 — Explore",
    heading: "Walk around the model.",
    intro:
      "Orbit the house, then choose a space to fly in. The roof lifts away to reveal the rooms beneath; switch to night to see how the house glows from within.",
    exterior: "Exterior orbit",
    day: "Day",
    night: "Night",
    timeLabel: "Light",
    zoomLabel: "Zoom",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    cutaway: "Roof lifted",
    roomsLabel: "Spaces",
    loading: "Preparing the model…",
    loadFailed: "The 3D model could not be loaded.",
    retry: "Try again",
    interact: "Interact with the model",
    release: "Done",
    controlsTitle: "Controls",
    controls: [
      "Drag to orbit · scroll or pinch to zoom · right-drag or two fingers to pan",
      "Keyboard (focus the model): arrows orbit, + / − zoom, 1–8 jump to a space, N toggles night, 0 or Esc returns outside",
    ],
    canvasLabel: "Interactive 3D model of Villa Rawda",
    fallbackTitle: "3D view unavailable on this device",
    fallbackBody:
      "Your browser does not offer WebGL, so you are seeing still renders of the same model. Every space, description and the plan below remain fully available.",
    area: "Area",
    level: { L0: "Ground level", L1: "Upper level" },
    orientation: "Orientation",
    palette: "Palette",
    showPlan: "Locate on plan",
    exteriorLine: "Three stone wings, one timber volume, one courtyard.",
    exteriorBody:
      "Seen from outside, the house is a low limestone base with a single timber-clad upper volume. The courtyard faces south; the pool continues its axis into the meadow.",
    textAltTitle: "Text description of the model",
    textAlt:
      "The ground floor forms a U around a south-facing courtyard: the entry gallery and guest suite form the west and east wings; the library, living pavilion and kitchen run along the north. A pool terrace lies to the south. One floor up, the principal suite sits above the living pavilion and cantilevers a metre to the north.",
  },
  rooms: {
    entry: {
      name: "Entry gallery",
      line: "A shaded threshold of stone.",
      body: "You arrive from the west along a path of stepping stones. A solid timber door opens into a tall, quiet gallery whose glass wall reveals the courtyard all at once.",
      orientation: "West wing, opens east",
      palette: "Limestone floor, lime plaster, oak",
    },
    courtyard: {
      name: "Courtyard",
      line: "The room without a roof.",
      body: "Two olive trees in raised stone beds frame a narrow rill that runs south into the pool. A slatted timber pergola shades the north edge, where the living pavilion opens fully.",
      orientation: "Open to the south",
      palette: "Terrace stone, olive, water",
    },
    living: {
      name: "Living pavilion",
      line: "Glass on both sides, stone at either end.",
      body: "The largest room is glazed to the garden on the north and to the courtyard on the south, so light crosses it all day. A floating stone stair rises along the west wall to the suite.",
      orientation: "North and south glazing",
      palette: "Oak floor, linen, honed dark stone",
    },
    kitchen: {
      name: "Kitchen & dining",
      line: "One long table, one stone island.",
      body: "A dark stone island and a timber dining table share a room with a long window over the counter. A wide opening joins it to the living pavilion.",
      orientation: "North-east corner",
      palette: "Dark stone, oiled oak",
    },
    study: {
      name: "Library",
      line: "A room of shelves and one window.",
      body: "A full-height timber bookcase lines the solid west wall. A single north window gives even, glare-free light to the desk.",
      orientation: "North-west corner",
      palette: "Oak, linen, limestone",
    },
    guest: {
      name: "Guest suite",
      line: "Its own door to the pool.",
      body: "The east wing holds a calm guest room with a sliding glass wall onto the pool terrace and a window to the morning sun.",
      orientation: "East wing, opens south",
      palette: "Oak floor, lime plaster",
    },
    suite: {
      name: "Principal suite",
      line: "Above the trees, behind the louvres.",
      body: "The upper volume holds a bedroom, a stone bath and dressing area. Its south wall is fully glazed and screened by vertical timber louvres; to the north, a long window frames the cypress line.",
      orientation: "Upper level, faces south",
      palette: "Timber cladding, limestone bath",
    },
    terrace: {
      name: "Pool terrace",
      line: "The axis continues into the meadow.",
      body: "A sixteen-metre pool lies across the south terrace, edged in pale stone. Shallow steps descend to the meadow; a stone bench closes the west end.",
      orientation: "South terrace",
      palette: "Terrace stone, water, timber",
    },
  },
  plan: {
    label: "03 — Plan",
    heading: "A schematic spatial overview.",
    intro:
      "Drawn from the same data as the 3D model, so every wall, opening and room you see here matches the house above. Select a space to highlight it in both.",
    ground: "Ground",
    upper: "Upper",
    levelsLabel: "Level",
    north: "N",
    scale: "5 m",
    disclaimer: "Schematic diagram for a fictional concept. Not to scale for construction, not a certified floor plan.",
    legend: { glass: "Glazing", door: "Door", opening: "Opening", tree: "Tree", water: "Water" },
    showIn3d: "Show in 3D",
    planLabel: "Schematic floor plan",
    footprint: "Ground floor below",
  },
  materials: {
    label: "04 — Materials",
    heading: "Five materials, no more.",
    intro: "The palette is deliberately short so that light, not finish, does the work.",
    items: [
      { name: "Warm limestone", note: "Walls, fascias, terrace", color: "#d9c8ab" },
      { name: "Oiled oak", note: "Floors, louvres, soffits", color: "#8c765a" },
      { name: "Lime plaster", note: "Interior partitions", color: "#ece5d8" },
      { name: "Dark bronze", note: "Window frames", color: "#4a3a2b" },
      { name: "Olive & water", note: "Courtyard, rill, pool", color: "#76805c" },
    ],
  },
  gallery: {
    label: "05 — Gallery",
    heading: "Views of the concept.",
    intro: "Still renders generated from the same procedural model you can explore above.",
    items: {
      hero_day: { title: "South-west, afternoon", caption: "The pool terrace and timber upper volume in late light." },
      hero_night: { title: "South-west, evening", caption: "The same view after dark, lit from within." },
      courtyard: { title: "Courtyard", caption: "Looking north through the olive trees into the living pavilion." },
      living: { title: "Living pavilion", caption: "Glazed to the garden, with the floating stone stair." },
      suite: { title: "Principal suite", caption: "Behind the timber louvres on the upper level." },
      aerial: { title: "From above", caption: "The U-shaped plan around its courtyard and pool." },
      terrace: { title: "Pool terrace", caption: "At the pool's east end, looking back across the water to the courtyard." },
      detail: { title: "West threshold", caption: "Coursed limestone and the oak entry door in raking afternoon light." },
    },
    open: "Enlarge",
    close: "Close",
    prev: "Previous",
    next: "Next",
    note: "Procedural concept renders. Not photographs, not a real property.",
  },
  studio: {
    label: "06 — Studio",
    heading: "Atelier Nawra is an imagined practice.",
    body: [
      "The studio, its name and this villa were invented by IYC to show how an architecture practice could present a concept: as a model to explore rather than a brochure to read.",
      "Nawra recalls the old word for the lime used in plaster — a material that breathes, cures slowly and softens with age. That is the spirit we gave the studio.",
    ],
    values: [
      { k: "Focus", v: "Houses, courtyards, landscape" },
      { k: "Method", v: "Climate first, then form" },
      { k: "Status", v: "Fictional — IYC demo" },
    ],
  },
  inquiry: {
    label: "07 — Inquire",
    heading: "Want an experience like this for your own project?",
    body: "IYC designs and builds interactive presentations for architects, developers and brands. This page is a demonstration; it collects no data and sends no messages.",
    cta: "Start a conversation with IYC",
    note: "Opens iyc.global in a new tab.",
  },
  footer: {
    line: "Villa Rawda by Atelier Nawra — a fictional concept. Demonstration by IYC.",
    credits: "3D model and renders generated procedurally in Blender for this demo. Typefaces: Instrument Serif, IBM Plex Sans, Noto Naskh Arabic (SIL Open Font License).",
    top: "Back to top",
    licenses: "Not a real property, listing, certified plan or engineering design.",
  },
};

const ar: Dict = {
  meta: {
    title: "فيلا الروضة — أتيليه نَوْرة · عرض تجريبي من IYC",
    description:
      "مفهوم معماري تفاعلي: فيلا متخيَّلة حول فناء، من الحجر الكلسي الدافئ والخشب المزيَّت، يمكن استكشافها ثلاثيًا مع مشاهد للغرف وإضاءة نهارية وليلية ومخطط تخطيطي. عرض توضيحي من IYC، وليست عقارًا حقيقيًا.",
    ogAlt: "تصوّر لفيلا منخفضة من الحجر الكلسي والخشب بجانب مسبح طويل، وأشجار زيتون في المقدمة.",
  },
  skip: "انتقل إلى المحتوى",
  brand: { name: "أتيليه نَوْرة", tagline: "عمارة وتنسيق مواقع — استوديو متخيَّل" },
  nav: {
    project: "المشروع",
    explore: "استكشاف",
    plan: "المخطط",
    gallery: "المعرض",
    studio: "الاستوديو",
    inquire: "تواصل",
    label: "التنقل الرئيسي",
  },
  switchTo: { label: "English", href: "/en/", lang: "en" },
  badge: "عرض مفاهيمي من IYC",
  disclaimer:
    "«أتيليه نَوْرة» ومشاريعه — «فيلا الروضة» و«دار الساحل» و«جناح البستان» — من ابتكار IYC لأغراض العرض التصميمي فقط. هذه ليست قائمة عقارية، ولا مخططًا معتمدًا، ولا تصميمًا هندسيًا قابلًا للتنفيذ.",
  hero: {
    kicker: "بيت مفاهيمي · موقع متخيَّل · ٢٠٢٦",
    title: "فيلا الروضة",
    lede: "بيت حول فناء، من الحجر الكلسي الدافئ والخشب المزيَّت، ينتظم حول شجرة زيتون وخطٍّ واحد من الماء.",
    ctaExplore: "استكشف النموذج",
    ctaPlan: "اقرأ المخطط",
    caption: "شكل ٠١ — منظر من الجنوب الغربي عبر شرفة المسبح. تصوّر إجرائي للمفهوم.",
    alt: "تصوّر مفاهيمي: فيلا منخفضة من الحجر الكلسي يعلوها حجم مكسوّ بالخشب، مع مسبح طويل وأشجار زيتون تحت سماء صافية.",
  },
  project: {
    label: "٠١ — المشروع",
    heading: "بيتٌ يصدّ حرّ العصر ويفتح ذراعيه للحديقة.",
    intro:
      "فيلا الروضة تمرين في الاقتصاد. ثلاثة أجنحة منخفضة من الحجر الكلسي تحتضن فناءً ينفتح جنوبًا على المسبح، ويستقرّ فوقها حجم خشبي واحد تظلّله شرائح عمودية. لا شيء هنا للزينة وحدها؛ كل عنصر يعمل في مواجهة الشمس.",
    principles: [
      {
        title: "حجرٌ يحفظ البرودة",
        body: "جدران كلسية سميكة تغلق البيت من الشمال والغرب، تمتصّ حرارة النهار ببطء وتعيدها بعد الغروب.",
      },
      {
        title: "خشبٌ يرشّح الضوء",
        body: "شرائح خشبية مزيَّتة وعريشة من الألواح تحوّل شمس الظهيرة الحادّة إلى أشرطة ظلٍّ تتحرّك على الأرض والجدران.",
      },
      {
        title: "حديقةٌ في القلب",
        body: "تنفتح الغرف الرئيسية كلها على الفناء، بشجرتَي الزيتون وساقية ضيّقة تقود النظر — والماء — نحو المسبح.",
      },
    ],
    facts: {
      area: "المساحة الداخلية",
      levels: "الطوابق",
      spaces: "الفضاءات",
      pool: "المسبح",
      unit: "م²",
      levelsValue: "أرضي + ١",
    },
    factsNote: "أرقام تقديرية محسوبة من النموذج المفاهيمي. غير مسّاحة وغير معتمدة.",
  },
  explore: {
    label: "٠٢ — استكشاف",
    heading: "تجوّل حول النموذج.",
    intro:
      "دُر حول البيت، ثم اختر فضاءً لتنتقل إليه. يرتفع السقف ليكشف الغرف تحته، وبدّل إلى الليل لترى كيف يتوهّج البيت من الداخل.",
    exterior: "الدوران الخارجي",
    day: "نهار",
    night: "ليل",
    timeLabel: "الإضاءة",
    zoomLabel: "التكبير",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
    cutaway: "السقف مرفوع",
    roomsLabel: "الفضاءات",
    loading: "جارٍ تجهيز النموذج…",
    loadFailed: "تعذّر تحميل النموذج الثلاثي الأبعاد.",
    retry: "أعد المحاولة",
    interact: "تفاعل مع النموذج",
    release: "تمّ",
    controlsTitle: "التحكّم",
    controls: [
      "اسحب للدوران · مرّر أو قرّب بإصبعين للتكبير · اسحب بالزرّ الأيمن أو بإصبعين للتحريك",
      "لوحة المفاتيح (بعد التركيز على النموذج): الأسهم للدوران، + / − للتكبير، ١–٨ للانتقال إلى فضاء، N للّيل، 0 أو Esc للعودة إلى الخارج",
    ],
    canvasLabel: "نموذج تفاعلي ثلاثي الأبعاد لفيلا الروضة",
    fallbackTitle: "العرض الثلاثي الأبعاد غير متاح على هذا الجهاز",
    fallbackBody:
      "متصفّحك لا يدعم WebGL، لذا تُعرض لك صور ثابتة من النموذج نفسه. تبقى الفضاءات والأوصاف والمخطط أدناه متاحة بالكامل.",
    area: "المساحة",
    level: { L0: "الطابق الأرضي", L1: "الطابق العلوي" },
    orientation: "الاتجاه",
    palette: "المواد",
    showPlan: "حدّده على المخطط",
    exteriorLine: "ثلاثة أجنحة من الحجر، حجم خشبي واحد، وفناء واحد.",
    exteriorBody:
      "من الخارج، يبدو البيت قاعدةً منخفضة من الحجر الكلسي يعلوها حجم واحد مكسوّ بالخشب. الفناء يتّجه جنوبًا، والمسبح يمدّ محوره نحو المرج.",
    textAltTitle: "وصف نصّي للنموذج",
    textAlt:
      "يشكّل الطابق الأرضي حرف U حول فناء متّجه جنوبًا: رواق المدخل في الجناح الغربي وجناح الضيوف في الشرقي، بينما تمتدّ المكتبة وجناح المعيشة والمطبخ على الضلع الشمالي. وإلى الجنوب شرفة المسبح. في الطابق العلوي، يقع الجناح الرئيسي فوق جناح المعيشة ويبرز مترًا نحو الشمال.",
  },
  rooms: {
    entry: {
      name: "رواق المدخل",
      line: "عتبة حجرية ظليلة.",
      body: "تصل من الغرب على ممرّ من البلاطات الحجرية. يفتح باب خشبي مصمت على رواق عالٍ هادئ، يكشف جداره الزجاجي الفناءَ دفعةً واحدة.",
      orientation: "الجناح الغربي، ينفتح شرقًا",
      palette: "أرضية حجر كلسي، جصّ، سنديان",
    },
    courtyard: {
      name: "الفناء",
      line: "الغرفة التي لا سقف لها.",
      body: "شجرتا زيتون في أحواض حجرية مرتفعة تؤطّران ساقية ضيّقة تجري جنوبًا نحو المسبح. وعريشة من الألواح الخشبية تظلّل الحافة الشمالية حيث ينفتح جناح المعيشة بالكامل.",
      orientation: "مفتوح نحو الجنوب",
      palette: "حجر الشرفة، زيتون، ماء",
    },
    living: {
      name: "جناح المعيشة",
      line: "زجاج من الجهتين، وحجر عند الطرفين.",
      body: "أكبر الغرف، مزجَّجة نحو الحديقة شمالًا ونحو الفناء جنوبًا، فيعبرها الضوء طوال النهار. ويصعد درج حجري معلّق بمحاذاة الجدار الغربي إلى الجناح الرئيسي.",
      orientation: "تزجيج شمالي وجنوبي",
      palette: "أرضية سنديان، كتّان، حجر داكن مصقول",
    },
    kitchen: {
      name: "المطبخ والطعام",
      line: "طاولة طويلة واحدة، وجزيرة حجرية واحدة.",
      body: "جزيرة من الحجر الداكن وطاولة طعام خشبية تتشاركان غرفةً ذات نافذة طويلة فوق سطح العمل، وتصلها فتحة واسعة بجناح المعيشة.",
      orientation: "الزاوية الشمالية الشرقية",
      palette: "حجر داكن، سنديان مزيَّت",
    },
    study: {
      name: "المكتبة",
      line: "غرفة من الرفوف ونافذة واحدة.",
      body: "مكتبة خشبية بكامل الارتفاع تكسو الجدار الغربي المصمت، ونافذة شمالية واحدة تمنح المكتب ضوءًا متساويًا بلا وهج.",
      orientation: "الزاوية الشمالية الغربية",
      palette: "سنديان، كتّان، حجر كلسي",
    },
    guest: {
      name: "جناح الضيوف",
      line: "بابٌ خاص نحو المسبح.",
      body: "يضمّ الجناح الشرقي غرفة ضيوف هادئة بجدار زجاجي منزلق على شرفة المسبح، ونافذة نحو شمس الصباح.",
      orientation: "الجناح الشرقي، ينفتح جنوبًا",
      palette: "أرضية سنديان، جصّ",
    },
    suite: {
      name: "الجناح الرئيسي",
      line: "فوق الأشجار، خلف الشرائح الخشبية.",
      body: "يضمّ الحجم العلوي غرفة نوم وحوض استحمام حجريًا ومساحة للملابس. جداره الجنوبي مزجَّج بالكامل وتحجبه شرائح خشبية عمودية، وفي الشمال نافذة طويلة تؤطّر صفّ السرو.",
      orientation: "الطابق العلوي، يتّجه جنوبًا",
      palette: "كسوة خشبية، حوض من الحجر الكلسي",
    },
    terrace: {
      name: "شرفة المسبح",
      line: "المحور يمتدّ نحو المرج.",
      body: "مسبح بطول ستة عشر مترًا يمتدّ عبر الشرفة الجنوبية بحافة من الحجر الفاتح. درجات منخفضة تنزل إلى المرج، ومقعد حجري يُغلق الطرف الغربي.",
      orientation: "الشرفة الجنوبية",
      palette: "حجر الشرفة، ماء، خشب",
    },
  },
  plan: {
    label: "٠٣ — المخطط",
    heading: "نظرة تخطيطية على الفضاءات.",
    intro:
      "مرسوم من البيانات نفسها التي بُني منها النموذج الثلاثي الأبعاد، فكلّ جدار وفتحة وغرفة هنا يطابق البيت أعلاه. اختر فضاءً لتمييزه في الاثنين.",
    ground: "أرضي",
    upper: "علوي",
    levelsLabel: "الطابق",
    north: "ش",
    scale: "٥ م",
    disclaimer: "رسم تخطيطي لمفهوم متخيَّل. ليس بمقياس صالح للتنفيذ، وليس مخططًا معتمدًا.",
    legend: { glass: "تزجيج", door: "باب", opening: "فتحة", tree: "شجرة", water: "ماء" },
    showIn3d: "اعرضه ثلاثيًا",
    planLabel: "مخطط أرضي تخطيطي",
    footprint: "الطابق الأرضي أدناه",
  },
  materials: {
    label: "٠٤ — المواد",
    heading: "خمس مواد، لا أكثر.",
    intro: "لوحة المواد قصيرة عمدًا، كي يقوم الضوء — لا التشطيب — بالعمل.",
    items: [
      { name: "حجر كلسي دافئ", note: "الجدران، الأطراف، الشرفة", color: "#d9c8ab" },
      { name: "سنديان مزيَّت", note: "الأرضيات، الشرائح، الأسقف", color: "#8c765a" },
      { name: "جصّ كلسي", note: "القواطع الداخلية", color: "#ece5d8" },
      { name: "برونز داكن", note: "إطارات النوافذ", color: "#4a3a2b" },
      { name: "زيتون وماء", note: "الفناء، الساقية، المسبح", color: "#76805c" },
    ],
  },
  gallery: {
    label: "٠٥ — المعرض",
    heading: "مشاهد من المفهوم.",
    intro: "صور ثابتة مولَّدة من النموذج الإجرائي نفسه الذي يمكنك استكشافه أعلاه.",
    items: {
      hero_day: { title: "الجنوب الغربي، بعد الظهر", caption: "شرفة المسبح والحجم الخشبي العلوي في ضوء متأخّر." },
      hero_night: { title: "الجنوب الغربي، مساءً", caption: "المنظر نفسه بعد الغروب، مضاءً من الداخل." },
      courtyard: { title: "الفناء", caption: "نظرة نحو الشمال عبر أشجار الزيتون إلى جناح المعيشة." },
      living: { title: "جناح المعيشة", caption: "مزجَّج نحو الحديقة، مع الدرج الحجري المعلّق." },
      suite: { title: "الجناح الرئيسي", caption: "خلف الشرائح الخشبية في الطابق العلوي." },
      aerial: { title: "من الأعلى", caption: "المخطط على شكل U حول الفناء والمسبح." },
      terrace: { title: "شرفة المسبح", caption: "من الطرف الشرقي للمسبح، بنظرة إلى الفناء عبر الماء." },
      detail: { title: "العتبة الغربية", caption: "مداميك الحجر الكلسي وباب المدخل من السنديان في ضوء العصر المائل." },
    },
    open: "تكبير",
    close: "إغلاق",
    prev: "السابق",
    next: "التالي",
    note: "تصوّرات إجرائية للمفهوم. ليست صورًا فوتوغرافية ولا عقارًا حقيقيًا.",
  },
  studio: {
    label: "٠٦ — الاستوديو",
    heading: "أتيليه نَوْرة ممارسة متخيَّلة.",
    body: [
      "ابتكرت IYC الاستوديو واسمه وهذه الفيلا لتُظهر كيف يمكن لمكتب معماري أن يقدّم مفهومًا: نموذجًا يُستكشَف، لا كتيّبًا يُقرأ.",
      "تستعيد «نَوْرة» الاسم القديم للكلس المستخدم في الجصّ — مادة تتنفّس، وتجفّ ببطء، وتلين مع الزمن. وهذه هي الروح التي منحناها للاستوديو.",
    ],
    values: [
      { k: "الاهتمام", v: "بيوت، أفنية، تنسيق مواقع" },
      { k: "المنهج", v: "المناخ أولًا، ثم الشكل" },
      { k: "الصفة", v: "متخيَّل — عرض من IYC" },
    ],
  },
  inquiry: {
    label: "٠٧ — تواصل",
    heading: "هل تريد تجربة كهذه لمشروعك؟",
    body: "تصمّم IYC وتطوّر عروضًا تفاعلية للمعماريين والمطوّرين والعلامات. هذه الصفحة عرض توضيحي؛ لا تجمع أي بيانات ولا ترسل أي رسائل.",
    cta: "ابدأ محادثة مع IYC",
    note: "يفتح iyc.global في علامة تبويب جديدة.",
  },
  footer: {
    line: "فيلا الروضة من أتيليه نَوْرة — مفهوم متخيَّل. عرض توضيحي من IYC.",
    credits: "النموذج الثلاثي الأبعاد والتصوّرات مولَّدة إجرائيًا في Blender لهذا العرض. الخطوط: Instrument Serif وIBM Plex Sans وNoto Naskh Arabic (رخصة SIL المفتوحة للخطوط).",
    top: "العودة إلى الأعلى",
    licenses: "ليست عقارًا حقيقيًا ولا قائمة عقارية ولا مخططًا معتمدًا ولا تصميمًا هندسيًا.",
  },
};

export const dictionaries: Record<Locale, Dict> = { en, ar };

export { formatNumber } from "./format";
