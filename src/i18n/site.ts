/**
 * Site-wide copy for the multi-page Atelier Nawra website (EN / AR). The Villa Rawda explorer,
 * plan and gallery copy stays in ./content.ts. Everything here is written for a fictional studio:
 * no awards, named people, clients, built work, prices or market availability are claimed.
 */
import type { ArticleSlug, ProjectSlug, Status, Typology } from "@/data/projects";
import type { EditorialId } from "@/lib/editorial";
import type { ImageId } from "@/lib/images";
import type { Locale } from "./content";

export interface ProjectCopy {
  name: string;
  kicker: string;
  summary: string;
  setting: string;
  /** context: the (fictional) site and brief */
  context: string[];
  /** design intent, as short titled points */
  intent: { title: string; body: string }[];
  /** indicative figures read from the concept model; label/value pairs */
  figures: { k: string; v: string }[];
  figuresNote: string;
  captions: Partial<Record<ImageId, { title: string; caption: string }>>;
}

export interface Block {
  /** "p" paragraph, "h" subheading, "q" pull quote, "img" figure */
  t: "p" | "h" | "q" | "img";
  text?: string;
  img?: ImageId;
}

export interface ArticleCopy {
  title: string;
  dek: string;
  kicker: string;
  readTime: string;
  lead: ImageId;
  leadAlt: string;
  body: Block[];
  figCaptions: Partial<Record<ImageId, string>>;
  relatedProject: ProjectSlug;
}

export interface SiteDict {
  nav: {
    home: string;
    projects: string;
    studio: string;
    services: string;
    process: string;
    journal: string;
    contact: string;
    inquire: string;
    primary: string;
    menu: string;
    close: string;
    breadcrumb: string;
    langName: string;
  };
  common: {
    viewProject: string;
    allProjects: string;
    readArticle: string;
    readMore: string;
    related: string;
    relatedWorks: string;
    concept: string;
    renderNote: string;
    iycCta: string;
    iycNote: string;
    contactCta: string;
    figure: string;
    min: string;
    /** short on-image label for AI-generated editorial images */
    aiLabel: string;
  };
  /** AI-generated editorial concept images (see src/lib/editorial.ts); never used for model-exact views */
  editorial: {
    alt: Record<EditorialId, string>;
    /** home hero caption (Villa Rawda-inspired image) */
    homeCaption: string;
    /** concept-study hero caption (Dar Sahel, Bustan Pavilion) */
    studyCaption: string;
    /** caption under the Interiors service image */
    servicesCaption: string;
  };
  types: Record<Typology, string>;
  statuses: Record<Status, string>;
  meta: Record<"home" | "projects" | "studio" | "services" | "process" | "journal" | "contact" | "demo" | "notFound", { title: string; description: string }>;
  home: {
    kicker: string;
    title: string;
    lede: string;
    heroAlt: string;
    intro: string;
    introLink: string;
    worksLabel: string;
    worksHeading: string;
    signatureLabel: string;
    signatureHeading: string;
    signatureBody: string;
    signaturePoints: string[];
    signatureCta: string;
    approachLabel: string;
    approachHeading: string;
    approach: { title: string; body: string }[];
    approachLink: string;
    servicesLabel: string;
    servicesHeading: string;
    servicesLink: string;
    materialsLabel: string;
    materialsHeading: string;
    materialsBody: string;
    materialsLink: string;
    journalLabel: string;
    journalHeading: string;
    inquiryLabel: string;
    inquiryHeading: string;
    inquiryBody: string;
  };
  projectsPage: {
    label: string;
    heading: string;
    intro: string;
    filterType: string;
    filterStatus: string;
    all: string;
    /** "{n}" and "{total}" are replaced with locale digits */
    showing: string;
    empty: string;
    reset: string;
    note: string;
  };
  project: {
    context: string;
    intent: string;
    figures: string;
    gallery: string;
    galleryIntro: string;
    noPlan: string;
    exploreCta: string;
    signatureNote: string;
  };
  projects: Record<ProjectSlug, ProjectCopy>;
  services: {
    label: string;
    heading: string;
    intro: string;
    covers: string;
    receive: string;
    seeAlso: string;
    items: { id: "architecture" | "interiors" | "landscape"; title: string; line: string; body: string; covers: string[]; receive: string[]; project: ProjectSlug }[];
    note: string;
  };
  process: {
    label: string;
    heading: string;
    intro: string;
    stages: { title: string; body: string; outputs: string[] }[];
    outputsLabel: string;
    faqLabel: string;
    faq: { q: string; a: string }[];
  };
  studio: {
    label: string;
    heading: string;
    intro: string[];
    principlesLabel: string;
    principles: { title: string; body: string }[];
    nameLabel: string;
    name: string;
    notLabel: string;
    not: string[];
    imageAlt: string;
  };
  journal: {
    label: string;
    heading: string;
    intro: string;
    back: string;
    published: string;
    articles: Record<ArticleSlug, ArticleCopy>;
  };
  contact: {
    label: string;
    heading: string;
    intro: string;
    demoTitle: string;
    demoBody: string;
    plannerLabel: string;
    plannerHeading: string;
    plannerIntro: string;
    qType: string;
    types: string[];
    qStage: string;
    stages: string[];
    qPriorities: string;
    priorities: string[];
    qSetting: string;
    settings: string[];
    summary: string;
    summaryEmpty: string;
    copy: string;
    copied: string;
    copyFailed: string;
    clear: string;
    privacy: string;
    briefLines: { type: string; stage: string; setting: string; priorities: string; none: string };
    prepareLabel: string;
    prepare: string[];
  };
  demo: {
    label: string;
    heading: string;
    intro: string;
    sections: { title: string; body: string }[];
  };
  footer: {
    tagline: string;
    work: string;
    studioCol: string;
    journalCol: string;
    contactCol: string;
    demo: string;
    legal: string;
    top: string;
    privacy: string;
    navLabel: string;
  };
  notFound: { heading: string; body: string; home: string };
}

const en: SiteDict = {
  nav: {
    home: "Home",
    projects: "Projects",
    studio: "Studio",
    services: "Services",
    process: "Process",
    journal: "Journal",
    contact: "Contact",
    inquire: "Inquire",
    primary: "Primary",
    menu: "Menu",
    close: "Close menu",
    breadcrumb: "Breadcrumb",
    langName: "English",
  },
  common: {
    viewProject: "View project",
    allProjects: "All projects",
    readArticle: "Read the essay",
    readMore: "Read more",
    related: "Related",
    relatedWorks: "Related works",
    concept: "Concept",
    renderNote: "Procedural concept renders made for this demo. Not photographs, not a real property.",
    iycCta: "Start a conversation with IYC",
    iycNote: "Opens iyc.global in a new tab.",
    contactCta: "Plan an inquiry",
    figure: "Fig.",
    min: "min read",
    aiLabel: "AI-generated concept image",
  },
  editorial: {
    alt: {
      hero_day_inspiration:
        "AI-generated concept image: a limestone villa with a timber-louvred upper volume, olive trees and a long pool on a paved terrace in late-afternoon light.",
      living_inspiration:
        "AI-generated concept image: a living room with a beamed timber ceiling, a stone wall, linen sofas and a timber table, opening through tall glazed doors to a terrace under a flowering pergola.",
      sahel_hero_inspiration:
        "AI-generated concept image: a white upper volume with a timber pergola above a dry-stone lower storey and an infinity pool, on terraced slopes with olives and pines, the sea beyond.",
      bustan_hero_inspiration:
        "AI-generated concept image: a garden pavilion of five shallow brick vaults with glazed bays and a long table inside, reflected in a stone basin and framed by lemon trees and cypresses.",
    },
    homeCaption:
      "Inspired by Villa Rawda — AI-generated concept image. It is not the explorable model, not a photograph and not a real property or client project; the model-exact renders are on the project page.",
    studyCaption:
      "Inspiration view — AI-generated concept image. It is not a render of this study's massing model, not a photograph and not a built project; the study's own renders are in the gallery below.",
    servicesCaption: "Illustrative interior — AI-generated concept image. It does not show a room from any of the three projects.",
  },
  types: { house: "House", pavilion: "Pavilion" },
  statuses: { model: "Explorable model", study: "Concept study" },
  meta: {
    home: {
      title: "Atelier Nawra — architecture, interiors & landscape · IYC concept demo",
      description:
        "A fictional architecture studio for hot, bright places: courtyard houses, terraced hillside homes and garden pavilions, with an explorable 3D concept villa. An IYC demonstration.",
    },
    projects: {
      title: "Projects — Atelier Nawra",
      description: "Three concept works by a fictional studio: an explorable courtyard villa, a terraced coastal house and a vaulted orchard pavilion.",
    },
    studio: {
      title: "Studio — Atelier Nawra",
      description: "An imagined practice working climate first: shade, mass, water and a short palette of materials.",
    },
    services: {
      title: "Services — Atelier Nawra",
      description: "Architecture, interiors, and landscape and site design, as a studio of this kind could offer them.",
    },
    process: {
      title: "Process — Atelier Nawra",
      description: "Five stages from first site visit to the planted garden, and what you see at each.",
    },
    journal: {
      title: "Journal — Atelier Nawra",
      description: "Essays on courtyards, climate and material restraint.",
    },
    contact: {
      title: "Contact — Atelier Nawra",
      description: "Plan a project brief on this page (nothing is sent), or talk to IYC about an experience like this one.",
    },
    demo: {
      title: "About this demo — Atelier Nawra",
      description: "What is fictional, how the images were made, and what this site does not do.",
    },
    notFound: { title: "Page not found — Atelier Nawra", description: "This page does not exist." },
  },
  home: {
    kicker: "Atelier Nawra · architecture, interiors & landscape",
    title: "Houses of shade, stone and water.",
    lede: "We design homes and garden buildings for hot, bright places — rooms arranged around courtyards, terraces and trees, built from a short palette that ages well.",
    /** alt text of the home page's social image (the terrace render); the on-page hero uses editorial.alt */
    heroAlt: "Concept render: a limestone villa with a timber-louvred upper volume seen across a long pool and a paved terrace.",
    intro:
      "Atelier Nawra is an imagined practice created by IYC. Its work is fictional, but the way it is presented here is real: project pages you can read, a model you can walk around, and essays that explain the thinking.",
    introLink: "About the studio",
    worksLabel: "Selected works",
    worksHeading: "Three concepts, one way of working.",
    signatureLabel: "Signature · Explore",
    signatureHeading: "Walk around Villa Rawda before it exists.",
    signatureBody:
      "The flagship concept is published as a live 3D model. Orbit the house, lift the roof away from any room, switch to evening light, and follow each space on a plan drawn from the same data.",
    signaturePoints: ["Eight spaces, each with its own camera view", "Roof cutaway and day / night light", "Floor plan synchronised with the model", "Keyboard, touch and no-WebGL fallback"],
    signatureCta: "Open the model",
    approachLabel: "Approach",
    approachHeading: "Climate first, then form.",
    approach: [
      { title: "Shade before glass", body: "Overhangs, louvres and pergolas are drawn first; windows are placed where the shade already is." },
      { title: "Mass that holds the cool", body: "Thick stone and earth walls slow the day's heat and give it back after dark, when it is welcome." },
      { title: "The garden as a room", body: "Courtyards, terraces and planted edges are designed with the same care as the rooms that open onto them." },
    ],
    approachLink: "How a project unfolds",
    servicesLabel: "Services",
    servicesHeading: "One studio from first sketch to the planted garden.",
    servicesLink: "All services",
    materialsLabel: "Materials",
    materialsHeading: "A short palette, chosen to age.",
    materialsBody:
      "Limestone, oiled oak, lime plaster, bronze and water. Each is used for one job and left honest, so that light, not finish, does the work.",
    materialsLink: "Read: Five materials, no more",
    journalLabel: "Journal",
    journalHeading: "Notes on climate and craft.",
    inquiryLabel: "Inquire",
    inquiryHeading: "Thinking about a house, a pavilion or a garden?",
    inquiryBody:
      "Atelier Nawra is fictional and takes no commissions. You can still plan a brief on the contact page — or talk to IYC, who built this site, about presenting your own project this way.",
  },
  projectsPage: {
    label: "Projects",
    heading: "Work in concept.",
    intro:
      "Every project here is an unbuilt concept by a fictional studio. None is for sale, none has a real address, and no image is a photograph: the project images are renders, and a few clearly labelled editorial images are AI-generated concepts.",
    filterType: "Typology",
    filterStatus: "Status",
    all: "All",
    showing: "Showing {n} of {total} projects",
    empty: "No project matches both filters.",
    reset: "Clear filters",
    note: "Filters update the address bar, so a filtered view can be shared or bookmarked.",
  },
  project: {
    context: "Context",
    intent: "Design intent",
    figures: "Indicative figures",
    gallery: "Images",
    galleryIntro: "Renders of the study model. Select an image to enlarge it.",
    noPlan: "This is a massing and image study: no floor plan is published, because none has been developed.",
    exploreCta: "Explore the model",
    signatureNote: "Live 3D model, room views, day and night, synchronised plan.",
  },
  projects: {
    "villa-rawda": {
      name: "Villa Rawda",
      kicker: "Courtyard house · Inland countryside",
      summary: "Three low limestone wings around a south-facing courtyard, one timber volume above, and a single line of water.",
      setting: "Fictional inland site, olive country",
      context: [],
      intent: [],
      figures: [],
      figuresNote: "",
      captions: {},
    },
    "dar-sahel": {
      name: "Dar Sahel",
      kicker: "Terraced house · Coastal hillside",
      summary: "A house that steps down an old terraced slope in two white volumes, ending in a long pool that seems to meet the sea.",
      setting: "Fictional coastal hillside, south-facing",
      context: [
        "The imagined site is a south-facing slope above the sea, cut long ago into stone-walled terraces for olives. The study asks how a family house could sit on those terraces without erasing them.",
        "Rather than levelling the hill, the house occupies two of the existing steps. The upper volume sits on the highest terrace with an entrance court behind it; the lower volume is tucked under the upper terrace, so the house reads from the sea as two calm horizontal lines in a field of stone walls and olives.",
      ],
      intent: [
        { title: "Keep the terraces", body: "New retaining walls are drawn in the same rough stone as the old ones, and the olive rows continue on either side of the house." },
        { title: "A roof you can live on", body: "The lower house's roof becomes the upper house's terrace, shaded by a deep timber pergola and edged with a planted parapet." },
        { title: "Look out, not down", body: "Both living rooms are glazed full-width to the south under deep overhangs; the pool's far edge falls away so the eye goes straight to the horizon." },
      ],
      figures: [
        { k: "Levels", v: "2 + pool terrace" },
        { k: "Massing", v: "≈ 350 m² gross" },
        { k: "Pool", v: "22 × 4.4 m" },
        { k: "Terrace drop", v: "≈ 3.4 m per level" },
      ],
      figuresNote: "Read from the massing model of the study. Not surveyed, not a design for construction.",
      captions: {
        sahel_hero: { title: "From the lower slope", caption: "The two volumes on their terraces, the pergola on the roof between them." },
        sahel_pool: { title: "Pool terrace", caption: "The vanishing edge, with the retaining wall of the lower house to the right." },
        sahel_living: { title: "Lower living room", caption: "Full-width glazing to the pool terrace and the sea beyond." },
        sahel_dusk: { title: "Evening", caption: "Both levels lit from within; the pergola glows above the parapet." },
      },
    },
    "bustan-pavilion": {
      name: "Bustan Pavilion",
      kicker: "Garden pavilion · Orchard",
      summary: "Five shallow brick vaults on rammed-earth walls: a single room for long meals and quiet afternoons in a citrus orchard.",
      setting: "Fictional walled orchard",
      context: [
        "The brief imagined for this study is modest: a covered room at the heart of an orchard, used for gatherings, reading and shade in the hottest months. It needs no bedrooms and no kitchen — only a roof, a table and water.",
        "The pavilion closes its north side with a thick rammed-earth wall and opens south to a long stone basin on the orchard's axis. Citrus rows run east and west; cypresses mark the corners.",
      ],
      intent: [
        { title: "Vaults for a calm ceiling", body: "Five shallow brick vaults, each 4.2 m wide, give a ceiling that rises gently over every bay and keeps the room's height without bulk." },
        { title: "Earth that breathes", body: "Rammed-earth walls, compacted in layers, hold the cool of the night and show their strata as a quiet texture." },
        { title: "Water on the axis", body: "A narrow basin, flush with the gravel, reflects the vaults and cools the air drawn in through the open bays." },
      ],
      figures: [
        { k: "Bays", v: "5 vaults × 4.2 m" },
        { k: "Covered room", v: "≈ 230 m²" },
        { k: "Ceiling height", v: "≈ 3.0 m rising to 4.0 m" },
        { k: "Basin", v: "14 × 4.4 m" },
      ],
      figuresNote: "Read from the study model. Indicative only; no structure has been engineered.",
      captions: {
        bustan_hero: { title: "Approach", caption: "The five vaults seen across the orchard lawn, cypresses at the corners." },
        bustan_interior: { title: "Under the vaults", caption: "The long table, oak tie beams and the rammed-earth end wall." },
        bustan_detail: { title: "West end", caption: "Rammed-earth strata, a brick pier and the curve of the first vault." },
        bustan_dusk: { title: "Evening on the axis", caption: "The pavilion lit from within, framed by the basin's planting." },
      },
    },
  },
  services: {
    label: "Services",
    heading: "Architecture, interiors and the land around them.",
    intro:
      "A house, its rooms and its garden are one problem. This page describes how a studio like Atelier Nawra would organise its work — the studio is fictional and does not accept commissions.",
    covers: "What it covers",
    receive: "What you receive",
    seeAlso: "See it in",
    items: [
      {
        id: "architecture",
        title: "Architecture",
        line: "New houses, additions and garden buildings.",
        body: "We start with sun, wind and the shape of the land, then draw the house that answers them. Massing, section and shade are settled before any facade is designed.",
        covers: ["Site reading and climate study", "Massing and spatial concept", "Design development to permit stage", "Coordination with a local architect of record and engineers"],
        receive: ["Concept drawings and a working 3D model", "Sun and shade studies across the year", "Developed plans, sections and elevations", "An outline material specification"],
        project: "villa-rawda",
      },
      {
        id: "interiors",
        title: "Interiors",
        line: "Rooms, joinery and light, drawn with the architecture.",
        body: "Interiors are designed alongside the building, not after it: built-in oak joinery, stone surfaces, and lighting that makes evenings as legible as days.",
        covers: ["Room layouts and furniture planning", "Joinery and built-in storage", "Interior finishes and samples", "Daylight and evening lighting design"],
        receive: ["Interior plans and elevations", "Joinery drawings", "A sample board of finishes", "A lighting layout with lamp types"],
        project: "dar-sahel",
      },
      {
        id: "landscape",
        title: "Landscape & site",
        line: "Courtyards, terraces, water and planting.",
        body: "We plan the garden from the first sketch: where trees cast shade, where water runs, which terraces are kept. Planting favours species that suit a dry summer.",
        covers: ["Courtyards, terraces and paths", "Pools, basins and rills", "Planting concepts for dry climates", "Retaining walls and terracing"],
        receive: ["A landscape plan and planting palette", "Hard-landscape details", "Water features in plan and section", "A phasing plan for planting"],
        project: "bustan-pavilion",
      },
    ],
    note: "Illustrative service descriptions for a fictional practice. No fees, timescales or outcomes are offered.",
  },
  process: {
    label: "Process",
    heading: "Five stages, from first visit to the planted garden.",
    intro: "Each stage ends with something you can see and comment on. Nothing moves forward until the previous drawings make sense to everyone at the table.",
    outputsLabel: "You see",
    stages: [
      {
        title: "Listening and site",
        body: "We walk the land at different times of day, record the sun, the views and the wind, and write the brief together: who lives here, how, and in which season.",
        outputs: ["A written brief", "Site photographs and sun-path notes", "Constraints to check with local authorities"],
      },
      {
        title: "Concept",
        body: "Two or three simple massing options, each tested against shade and orientation. One is chosen and refined into a single concept.",
        outputs: ["Massing models", "Sun and shade studies", "A concept plan and section"],
      },
      {
        title: "Design development",
        body: "Rooms, openings, materials and the garden are drawn together. The 3D model becomes the shared reference for every conversation.",
        outputs: ["Developed plans and sections", "An explorable 3D model", "Material samples"],
      },
      {
        title: "Technical and permits",
        body: "With a local architect of record and engineers, the design is prepared for permit and for pricing by builders.",
        outputs: ["Permit drawing set", "Outline specification", "A list of questions for builders"],
      },
      {
        title: "Building and planting",
        body: "During construction the studio answers questions on site and checks samples. Planting follows the seasons, often after the house is finished.",
        outputs: ["Site visit notes", "Sample approvals", "A planting calendar"],
      },
    ],
    faqLabel: "Questions",
    faq: [
      { q: "Is Atelier Nawra a real practice?", a: "No. The studio, its projects and this process were invented by IYC for a design demonstration. Nothing on this site is an offer of services." },
      { q: "Are the project images photographs?", a: "No. The project images are renders of procedural 3D models made for this site; a few editorial images, labelled where they appear, are AI-generated concept images. No real house, site or client is shown." },
      { q: "Why show a process for a fictional studio?", a: "Because a credible studio website explains how work happens, not only what it looks like. This page shows how that story could be told." },
    ],
  },
  studio: {
    label: "Studio",
    heading: "An imagined practice, working climate first.",
    intro: [
      "Atelier Nawra was invented by IYC to show how an architecture studio could present itself on the web: through projects that can be read slowly, a model that can be explored, and writing that explains the thinking behind the forms.",
      "Its imagined work is houses, courtyards and garden buildings in hot, bright places. Every project starts from the same questions: where is the shade, where is the water, and which walls should be heavy?",
    ],
    principlesLabel: "Principles",
    principles: [
      { title: "Climate first, then form", body: "Orientation, shade and air movement are decided before style. A good plan in the wrong orientation is not a good plan." },
      { title: "Fewer materials, used well", body: "Each material is chosen for one job and left honest. A short palette ages together." },
      { title: "Gardens are rooms", body: "Courtyards and terraces receive the same attention as interiors — they are where life happens for half the year." },
      { title: "Models are conversations", body: "We share 3D models early and often, because people understand space by moving through it." },
    ],
    nameLabel: "The name",
    name: "Nawra recalls the old word for the lime used in plaster: a material that breathes, cures slowly and softens with age. That is the temperament we gave the studio.",
    notLabel: "What this site does not claim",
    not: ["No built projects, awards or publications", "No named architects or staff", "No clients, testimonials or prices", "No real addresses or properties for sale"],
    imageAlt: "Concept render: coursed limestone wall and oak door in low afternoon light.",
  },
  journal: {
    label: "Journal",
    heading: "Notes on climate and craft.",
    intro: "Short essays that explain the ideas behind the studio's concepts. Written for this demonstration; general principles, not technical advice.",
    back: "All essays",
    published: "Essay",
    articles: {
      "courtyard-climate": {
        title: "The courtyard as a climate device",
        dek: "Why an old plan type still makes sense for houses in hot, dry places — and how Villa Rawda uses it.",
        kicker: "Essay · Climate",
        readTime: "5",
        lead: "courtyard",
        leadAlt: "Concept render: a paved courtyard with two olive trees and a narrow rill leading to the living pavilion.",
        relatedProject: "villa-rawda",
        figCaptions: {
          courtyard: "Villa Rawda's courtyard, looking north to the living pavilion. Procedural render.",
          aerial: "From above: three wings around the court, the pool continuing the axis south.",
          terrace: "The pool terrace at the open, southern end of the court.",
        },
        body: [
          { t: "p", text: "A courtyard is the simplest climate device a house can have. Turn the rooms inward around an open space, keep that space small enough to be shaded for much of the day, and you create a pocket of air that behaves differently from the street or the open field outside." },
          { t: "h", text: "Shade first" },
          { t: "p", text: "In a narrow court the walls shade the ground for most of the morning and afternoon. Shaded paving stays cooler than paving in full sun, and the air above it is cooler too. Add a tree and the effect deepens: leaves intercept the light before it ever reaches stone." },
          { t: "p", text: "That is why Villa Rawda's courtyard is not a lawn but a shaded room: two olive trees in raised beds, a slatted pergola along the north edge, and pale paving that reflects light into the rooms without storing much heat." },
          { t: "img", img: "courtyard" },
          { t: "h", text: "Mass and the night" },
          { t: "p", text: "Thick masonry walls are slow. They take in heat during the day and release it hours later. In climates where nights are much cooler than days, that delay is useful: rooms stay comfortable through the afternoon, and the stored heat is flushed out by opening the house after sunset." },
          { t: "q", text: "The courtyard does not fight the climate. It borrows the night and spends it during the day." },
          { t: "p", text: "The courtyard helps this night flushing. Cool air settles into the enclosed space, and rooms that open onto it on one side and to a garden or a high window on the other can be ventilated across their depth." },
          { t: "h", text: "Water, used sparingly" },
          { t: "p", text: "Moving water feels cooling, even in small amounts. A narrow rill or a shallow basin also adds sound and reflection. Villa Rawda uses a single line of water: a rill crosses the court and continues into the pool, tying the protected centre of the house to the open landscape." },
          { t: "img", img: "aerial" },
          { t: "h", text: "What it asks of the plan" },
          { t: "p", text: "A courtyard plan asks for discipline. Circulation tends to run around the edge, so rooms must be thin enough to be lit and ventilated from both sides. Corners need care. And the court must face the right way: in Villa Rawda it opens to the south, toward the pool, while the solid limestone walls face north and west." },
          { t: "p", text: "None of this is new. That is part of the point. The courtyard is one of the oldest answers to living in heat, and it remains one of the most beautiful." },
        ],
      },
      "five-materials": {
        title: "Five materials, no more",
        dek: "On choosing a short palette, giving each material one job, and letting light do the rest.",
        kicker: "Essay · Materials",
        readTime: "4",
        lead: "detail",
        leadAlt: "Concept render: coursed limestone and an oak door in raking light.",
        relatedProject: "villa-rawda",
        figCaptions: {
          detail: "Coursed limestone and oak at Villa Rawda's west threshold. Procedural render.",
          living: "Oak floor and ceiling, lime plaster and bronze-framed glazing in the living pavilion.",
          bustan_detail: "The same discipline at Bustan Pavilion: earth, brick, oak.",
        },
        body: [
          { t: "p", text: "Villa Rawda is built, in concept, from five materials: warm limestone, oiled oak, lime plaster, dark bronze, and the combination of olive and water in the garden. The list is short on purpose." },
          { t: "h", text: "One job each" },
          { t: "p", text: "Limestone builds the heavy walls and the terrace. Oak makes the floors, the soffits and the louvres that filter light. Lime plaster lines the interior partitions. Bronze frames the glass. Planting and water make the garden. When each material has a clear role, the house becomes easier to read — you know what is structure, what is skin and what is furniture." },
          { t: "img", img: "detail" },
          { t: "h", text: "Materials that age together" },
          { t: "p", text: "Natural stone weathers. Oiled timber silvers outside and darkens inside. Lime plaster softens at the edges. Bronze develops a patina. None of these changes is a defect; each is the material settling into its place. A short palette ages as a family rather than as a collection of separate surfaces." },
          { t: "q", text: "A short palette is not austerity. It is a way of making room for light." },
          { t: "h", text: "Light does the work" },
          { t: "p", text: "Because surfaces are few and calm, the changes in light become the event: louvre shadows crossing an oak floor, evening sun on coursed stone, reflections from the rill on a plaster wall. The palette is the stage; light is the performance." },
          { t: "img", img: "living" },
          { t: "p", text: "The same rule shapes the other concepts. Dar Sahel is white lime render, rough stone and oak. Bustan Pavilion is earth, brick and oak, with water on its axis. Different places, the same restraint." },
        ],
      },
    },
  },
  contact: {
    label: "Contact",
    heading: "Plan a brief, then start a real conversation.",
    intro:
      "Atelier Nawra is a fictional studio, so this page cannot receive inquiries — and it does not pretend to. Instead, it helps you shape a project brief you can keep, and points to the team who built this site.",
    demoTitle: "Want a website like this for your practice or project?",
    demoBody: "IYC designs and builds interactive presentations for architects, developers and brands. This demo collects no data and sends no messages.",
    plannerLabel: "Brief planner",
    plannerHeading: "Sketch your project in four questions.",
    plannerIntro: "Your choices stay in this browser tab. Nothing is sent, stored or tracked; copy the summary if you want to keep it.",
    qType: "What are you planning?",
    types: ["A new house", "A garden pavilion", "An interior renovation", "A garden or courtyard"],
    qStage: "Where are you now?",
    stages: ["Just an idea", "I have a site", "A design is under way"],
    qSetting: "What is the setting?",
    settings: ["Countryside", "Coast", "Town or city", "Not decided"],
    qPriorities: "What matters most?",
    priorities: ["Shade and cool rooms", "A courtyard or terrace", "Water in the garden", "Privacy", "Natural materials", "Room for guests"],
    summary: "Your brief",
    summaryEmpty: "Choose at least one answer to see a summary.",
    copy: "Copy summary",
    copied: "Copied to the clipboard.",
    copyFailed: "Copying is not available in this browser; select the text instead.",
    clear: "Start over",
    privacy: "Nothing leaves this page.",
    briefLines: { type: "Project", stage: "Stage", setting: "Setting", priorities: "Priorities", none: "—" },
    prepareLabel: "Before any first meeting",
    prepare: [
      "A site plan or a map link, with north marked",
      "Photographs of the site at different times of day",
      "A list of rooms and how often each is used",
      "Three images of places you love, and why",
    ],
  },
  demo: {
    label: "About this demo",
    heading: "What is real here, and what is not.",
    intro: "This website is a concept demonstration by IYC. It is designed to feel like a real studio's site, so it is important to be clear about what it is.",
    sections: [
      { title: "Fictional studio and projects", body: "Atelier Nawra, Villa Rawda, Dar Sahel and Bustan Pavilion are invented. They are not client work, not property listings and not buildable designs. Floor plans and figures are schematic and indicative." },
      { title: "How the images were made", body: "The project galleries, the explorer stills and the other project images are renders of procedural 3D models generated in Blender by scripts in this project, and are labelled as renders. Four editorial images — the home page hero, the Dar Sahel and Bustan Pavilion headers and cards, and the Interiors service image — are AI-generated concept images supplied by the project owner (ChatGPT image generation). They are impressions, not renders of the models, and each is labelled where it appears. No photographs, stock images or third-party 3D assets are used." },
      { title: "The 3D model", body: "The Villa Rawda model and its floor plan are generated from one data file, so they always match. The model loads only when you reach it, and the page works without WebGL." },
      { title: "Privacy", body: "No cookies, analytics, trackers or forms. The brief planner runs entirely in your browser and sends nothing. External links go only to iyc.global." },
      { title: "Typefaces and licences", body: "Instrument Serif, IBM Plex Sans, IBM Plex Sans Arabic and Noto Naskh Arabic, under the SIL Open Font License, self-hosted. A full asset record is kept in the project repository (ASSET_LICENSES.md)." },
    ],
  },
  footer: {
    tagline: "Architecture, interiors and landscape for hot, bright places — a fictional studio.",
    work: "Work",
    studioCol: "Studio",
    journalCol: "Journal",
    contactCol: "Contact",
    demo: "About this demo",
    legal: "Atelier Nawra is fictional. A concept demonstration by IYC — not a real practice, property or offer.",
    top: "Back to top",
    privacy: "No cookies, no tracking, no forms.",
    navLabel: "Footer",
  },
  notFound: { heading: "This page does not exist.", body: "The link may be out of date. The projects and the journal are a good place to continue.", home: "Go to the home page" },
};

const ar: SiteDict = {
  nav: {
    home: "الرئيسية",
    projects: "المشاريع",
    studio: "الاستوديو",
    services: "الخدمات",
    process: "منهج العمل",
    journal: "المدوّنة",
    contact: "تواصل",
    inquire: "استفسار",
    primary: "التنقل الرئيسي",
    menu: "القائمة",
    close: "إغلاق القائمة",
    breadcrumb: "مسار التصفّح",
    langName: "العربية",
  },
  common: {
    viewProject: "عرض المشروع",
    allProjects: "كل المشاريع",
    readArticle: "اقرأ المقالة",
    readMore: "المزيد",
    related: "ذات صلة",
    relatedWorks: "أعمال ذات صلة",
    concept: "مفهوم",
    renderNote: "تصوّرات إجرائية للمفاهيم أُنتجت لهذا العرض. ليست صورًا فوتوغرافية ولا عقارًا حقيقيًا.",
    iycCta: "ابدأ محادثة مع IYC",
    iycNote: "يفتح iyc.global في علامة تبويب جديدة.",
    contactCta: "خطّط لاستفسارك",
    figure: "شكل",
    min: "دقائق قراءة",
    aiLabel: "صورة مفاهيمية مولَّدة بالذكاء الاصطناعي",
  },
  editorial: {
    alt: {
      hero_day_inspiration:
        "صورة مفاهيمية مولَّدة بالذكاء الاصطناعي: فيلا من الحجر الكلسي يعلوها حجم بشرائح خشبية، مع أشجار زيتون ومسبح طويل على شرفة مبلّطة في ضوء آخر النهار.",
      living_inspiration:
        "صورة مفاهيمية مولَّدة بالذكاء الاصطناعي: غرفة معيشة بسقف من روافد خشبية وجدار حجري وأرائك من الكتان وطاولة خشبية، تنفتح عبر أبواب زجاجية عالية على شرفة تحت عريشة مزهرة.",
      sahel_hero_inspiration:
        "صورة مفاهيمية مولَّدة بالذكاء الاصطناعي: حجم علوي أبيض تعلوه عريشة خشبية فوق طابق سفلي من الحجر الجاف ومسبح بحافة متلاشية، على سفوح مدرّجة بأشجار الزيتون والصنوبر، والبحر في الأفق.",
      bustan_hero_inspiration:
        "صورة مفاهيمية مولَّدة بالذكاء الاصطناعي: جناح حديقة من خمسة أقبية آجرّية منخفضة بفتحات مزجّجة وطاولة طويلة في الداخل، ينعكس في حوض حجري وتحيط به أشجار الليمون والسرو.",
    },
    homeCaption:
      "مستوحاة من فيلا الروضة — صورة مفاهيمية مولَّدة بالذكاء الاصطناعي. ليست النموذج القابل للاستكشاف، ولا صورة فوتوغرافية، ولا عقارًا أو مشروع عميل حقيقيًا؛ التصوّرات المطابقة للنموذج في صفحة المشروع.",
    studyCaption:
      "منظر استلهامي — صورة مفاهيمية مولَّدة بالذكاء الاصطناعي. ليست تصوّرًا لنموذج الكتلة في هذه الدراسة، ولا صورة فوتوغرافية، ولا مشروعًا مبنيًا؛ تصوّرات الدراسة نفسها في المعرض أدناه.",
    servicesCaption: "داخلية توضيحية — صورة مفاهيمية مولَّدة بالذكاء الاصطناعي. لا تُظهر غرفة من أيّ من المشاريع الثلاثة.",
  },
  types: { house: "بيت", pavilion: "جناح حديقة" },
  statuses: { model: "نموذج قابل للاستكشاف", study: "دراسة مفاهيمية" },
  meta: {
    home: {
      title: "أتيليه نَوْرة — عمارة وتصميم داخلي وتنسيق مواقع · عرض تجريبي من IYC",
      description:
        "استوديو معماري متخيَّل للأماكن الحارّة المشمسة: بيوت حول أفنية، وبيوت على مدرّجات ساحلية، وأجنحة حدائق، مع فيلا مفاهيمية يمكن استكشافها ثلاثيًا. عرض توضيحي من IYC.",
    },
    projects: {
      title: "المشاريع — أتيليه نَوْرة",
      description: "ثلاثة أعمال مفاهيمية لاستوديو متخيَّل: فيلا حول فناء قابلة للاستكشاف، وبيت على مدرّجات ساحلية، وجناح مقبّب في بستان.",
    },
    studio: {
      title: "الاستوديو — أتيليه نَوْرة",
      description: "ممارسة متخيَّلة تبدأ من المناخ: الظل والكتلة والماء ولوحة قصيرة من المواد.",
    },
    services: {
      title: "الخدمات — أتيليه نَوْرة",
      description: "العمارة والتصميم الداخلي وتنسيق المواقع، كما يمكن لاستوديو من هذا النوع أن يقدّمها.",
    },
    process: {
      title: "منهج العمل — أتيليه نَوْرة",
      description: "خمس مراحل من أول زيارة للموقع حتى زراعة الحديقة، وما تراه في كلّ منها.",
    },
    journal: {
      title: "المدوّنة — أتيليه نَوْرة",
      description: "مقالات عن الأفنية والمناخ والاقتصاد في المواد.",
    },
    contact: {
      title: "تواصل — أتيليه نَوْرة",
      description: "خطّط لموجز مشروعك على هذه الصفحة (لا يُرسَل شيء)، أو تحدّث إلى IYC عن تجربة كهذه.",
    },
    demo: {
      title: "عن هذا العرض — أتيليه نَوْرة",
      description: "ما المتخيَّل هنا، وكيف صُنعت الصور، وما الذي لا يفعله هذا الموقع.",
    },
    notFound: { title: "الصفحة غير موجودة — أتيليه نَوْرة", description: "هذه الصفحة غير موجودة." },
  },
  home: {
    kicker: "أتيليه نَوْرة · عمارة وتصميم داخلي وتنسيق مواقع",
    title: "بيوتٌ من الظلّ والحجر والماء.",
    lede: "نصمّم بيوتًا ومبانيَ حدائق للأماكن الحارّة المشمسة — غرفًا تنتظم حول الأفنية والشرفات والأشجار، من لوحة قصيرة من المواد تزداد جمالًا مع الزمن.",
    heroAlt: "تصوّر مفاهيمي: فيلا من الحجر الكلسي يعلوها حجم بشرائح خشبية، تُرى عبر مسبح طويل وشرفة مبلّطة.",
    intro:
      "أتيليه نَوْرة ممارسة متخيَّلة ابتكرتها IYC. أعمالها من نسج الخيال، لكنّ طريقة عرضها هنا حقيقية: صفحات مشاريع تُقرأ، ونموذج يُستكشَف بالتجوّل حوله، ومقالات تشرح الفكرة.",
    introLink: "عن الاستوديو",
    worksLabel: "أعمال مختارة",
    worksHeading: "ثلاثة مفاهيم، وطريقة عمل واحدة.",
    signatureLabel: "تجربة مميّزة · استكشاف",
    signatureHeading: "تجوّل في فيلا الروضة قبل أن تُبنى.",
    signatureBody:
      "يُنشر المفهوم الرئيسي نموذجًا حيًّا ثلاثي الأبعاد. دُر حول البيت، وارفع السقف عن أيّ غرفة، وبدّل إلى ضوء المساء، وتابع كلّ فضاء على مخطط مرسوم من البيانات نفسها.",
    signaturePoints: ["ثمانية فضاءات، لكلّ منها منظر خاص", "رفع السقف، وإضاءة نهارية وليلية", "مخطط أرضي متزامن مع النموذج", "لوحة المفاتيح واللمس، وبديل عند غياب WebGL"],
    signatureCta: "افتح النموذج",
    approachLabel: "المقاربة",
    approachHeading: "المناخ أولًا، ثم الشكل.",
    approach: [
      { title: "الظلّ قبل الزجاج", body: "نرسم البروزات والشرائح والعرائش أولًا، ثم نضع النوافذ حيث يكون الظلّ موجودًا أصلًا." },
      { title: "كتلة تحفظ البرودة", body: "جدران سميكة من الحجر والتراب تُبطئ حرارة النهار وتعيدها بعد الغروب، حين تكون مرغوبة." },
      { title: "الحديقة غرفةٌ أيضًا", body: "نصمّم الأفنية والشرفات وحواف الزرع بالعناية نفسها التي نمنحها للغرف المطلّة عليها." },
    ],
    approachLink: "كيف يتطوّر المشروع",
    servicesLabel: "الخدمات",
    servicesHeading: "استوديو واحد من الرسم الأول حتى الحديقة المزروعة.",
    servicesLink: "كل الخدمات",
    materialsLabel: "المواد",
    materialsHeading: "لوحة قصيرة، مختارة لتعتّق بجمال.",
    materialsBody:
      "حجر كلسي، وسنديان مزيَّت، وجصّ كلسي، وبرونز، وماء. لكلّ مادة عمل واحد، وتُترك على صدقها، كي يقوم الضوء — لا التشطيب — بالعمل.",
    materialsLink: "اقرأ: خمس مواد، لا أكثر",
    journalLabel: "المدوّنة",
    journalHeading: "ملاحظات في المناخ والصنعة.",
    inquiryLabel: "استفسار",
    inquiryHeading: "تفكّر في بيت أو جناح حديقة أو فناء؟",
    inquiryBody:
      "أتيليه نَوْرة متخيَّل ولا يقبل تكليفات. مع ذلك يمكنك التخطيط لموجز مشروعك في صفحة التواصل — أو التحدّث إلى IYC، صانعة هذا الموقع، عن عرض مشروعك بهذه الطريقة.",
  },
  projectsPage: {
    label: "المشاريع",
    heading: "أعمال في طور المفهوم.",
    intro:
      "كلّ مشروع هنا مفهوم غير مبنيّ لاستوديو متخيَّل. لا شيء منها معروض للبيع، ولا عنوان حقيقي لأيّ منها، ولا صورة فوتوغرافية بينها: صور المشاريع تصوّرات مولَّدة، وبضع صور تحريرية موسومة بوضوح مولَّدة بالذكاء الاصطناعي.",
    filterType: "النوع",
    filterStatus: "الحالة",
    all: "الكل",
    showing: "يُعرض {n} من {total} مشاريع",
    empty: "لا يوجد مشروع يطابق المرشّحين معًا.",
    reset: "مسح المرشّحات",
    note: "تُحدِّث المرشّحات عنوان الصفحة، فيمكن مشاركة العرض المرشَّح أو حفظه.",
  },
  project: {
    context: "السياق",
    intent: "النيّة التصميمية",
    figures: "أرقام تقديرية",
    gallery: "الصور",
    galleryIntro: "تصوّرات من نموذج الدراسة. اختر صورة لتكبيرها.",
    noPlan: "هذه دراسة كتلة وصورة: لا يُنشر مخطط أرضي لأنه لم يُطوَّر بعد.",
    exploreCta: "استكشف النموذج",
    signatureNote: "نموذج ثلاثي الأبعاد حيّ، ومناظر للغرف، ونهار وليل، ومخطط متزامن.",
  },
  projects: {
    "villa-rawda": {
      name: "فيلا الروضة",
      kicker: "بيت حول فناء · ريف داخلي",
      summary: "ثلاثة أجنحة منخفضة من الحجر الكلسي حول فناء متّجه جنوبًا، وحجم خشبي واحد فوقها، وخطّ واحد من الماء.",
      setting: "موقع ريفي متخيَّل بين أشجار الزيتون",
      context: [],
      intent: [],
      figures: [],
      figuresNote: "",
      captions: {},
    },
    "dar-sahel": {
      name: "دار الساحل",
      kicker: "بيت على مدرّجات · سفح ساحلي",
      summary: "بيت ينزل على سفح قديم مدرّج في حجمين أبيضين، وينتهي بمسبح طويل يبدو كأنه يلاقي البحر.",
      setting: "سفح ساحلي متخيَّل يتّجه جنوبًا",
      context: [
        "الموقع المتخيَّل سفح يطلّ جنوبًا على البحر، قُطِّع منذ زمن بعيد إلى مدرّجات بجدران حجرية لزراعة الزيتون. تسأل الدراسة: كيف يجلس بيت عائلي على هذه المدرّجات من دون أن يمحوها؟",
        "بدل تسوية التلّ، يشغل البيت درجتين من الدرجات القائمة. يجلس الحجم العلوي على أعلى مدرّج ومن خلفه فناء المدخل، بينما يندسّ الحجم السفلي تحت الشرفة العلوية، فيبدو البيت من البحر خطّين أفقيين هادئين بين جدران الحجر وأشجار الزيتون.",
      ],
      intent: [
        { title: "الإبقاء على المدرّجات", body: "تُرسم جدران الاستناد الجديدة بالحجر الخشن نفسه الذي بُنيت به القديمة، وتستمرّ صفوف الزيتون على جانبَي البيت." },
        { title: "سطحٌ يُعاش عليه", body: "يصبح سطح البيت السفلي شرفةً للبيت العلوي، تظلّلها عريشة خشبية عميقة ويحدّها حاجز مزروع." },
        { title: "النظر إلى الأفق لا إلى الأسفل", body: "غرفتا المعيشة مزجَّجتان بكامل عرضهما نحو الجنوب تحت بروزات عميقة، والحافة البعيدة للمسبح تختفي فتذهب العين مباشرةً إلى الأفق." },
      ],
      figures: [
        { k: "المستويات", v: "٢ + شرفة المسبح" },
        { k: "الكتلة", v: "≈ ٣٥٠ م² إجمالي" },
        { k: "المسبح", v: "٢٢ × ٤٫٤ م" },
        { k: "فرق المنسوب", v: "≈ ٣٫٤ م لكلّ مستوى" },
      ],
      figuresNote: "مقروءة من نموذج الكتلة للدراسة. غير مسّاحة، وليست تصميمًا للتنفيذ.",
      captions: {
        sahel_hero: { title: "من أسفل السفح", caption: "الحجمان على مدرّجيهما، والعريشة على السطح بينهما." },
        sahel_pool: { title: "شرفة المسبح", caption: "الحافة المتلاشية، وإلى اليمين جدار استناد البيت السفلي." },
        sahel_living: { title: "غرفة المعيشة السفلى", caption: "تزجيج بكامل العرض نحو شرفة المسبح والبحر من ورائها." },
        sahel_dusk: { title: "المساء", caption: "المستويان مضاءان من الداخل، والعريشة تتوهّج فوق الحاجز." },
      },
    },
    "bustan-pavilion": {
      name: "جناح البستان",
      kicker: "جناح حديقة · بستان",
      summary: "خمسة أقبية آجرّية منخفضة على جدران من التراب المدكوك: غرفة واحدة للموائد الطويلة وساعات العصر الهادئة في بستان حمضيات.",
      setting: "بستان مسوَّر متخيَّل",
      context: [
        "الموجز المتخيَّل لهذه الدراسة متواضع: غرفة مسقوفة في قلب بستان، للتجمّعات والقراءة والاحتماء بالظل في أشدّ الشهور حرًّا. لا تحتاج غرف نوم ولا مطبخًا — بل سقفًا وطاولة وماءً فقط.",
        "يُغلق الجناح جهته الشمالية بجدار سميك من التراب المدكوك، وينفتح جنوبًا على حوض حجري طويل على محور البستان. تمتدّ صفوف الحمضيات شرقًا وغربًا، وتعلّم أشجار السرو الزوايا.",
      ],
      intent: [
        { title: "أقبية لسقف هادئ", body: "خمسة أقبية آجرّية منخفضة، عرض كلّ منها ٤٫٢ م، تمنح سقفًا يرتفع بلطف فوق كلّ رواق، فتحفظ ارتفاع الغرفة من دون ثقل." },
        { title: "ترابٌ يتنفّس", body: "جدران التراب المدكوك، المضغوط طبقةً فوق طبقة، تحفظ برودة الليل وتُظهر طبقاتها ملمسًا هادئًا." },
        { title: "الماء على المحور", body: "حوض ضيّق بمستوى الحصى يعكس الأقبية ويلطّف الهواء الداخل عبر الأروقة المفتوحة." },
      ],
      figures: [
        { k: "الأروقة", v: "٥ أقبية × ٤٫٢ م" },
        { k: "الغرفة المسقوفة", v: "≈ ٢٣٠ م²" },
        { k: "ارتفاع السقف", v: "≈ ٣٫٠ م ويرتفع إلى ٤٫٠ م" },
        { k: "الحوض", v: "١٤ × ٤٫٤ م" },
      ],
      figuresNote: "مقروءة من نموذج الدراسة. تقديرية فقط؛ لم يُصمَّم أيّ هيكل إنشائيًا.",
      captions: {
        bustan_hero: { title: "الاقتراب", caption: "الأقبية الخمسة عبر عشب البستان، وأشجار السرو عند الزوايا." },
        bustan_interior: { title: "تحت الأقبية", caption: "الطاولة الطويلة، وروافد السنديان، وجدار الطرف من التراب المدكوك." },
        bustan_detail: { title: "الطرف الغربي", caption: "طبقات التراب المدكوك، ودعامة آجرّية، وانحناءة القبو الأول." },
        bustan_dusk: { title: "مساءٌ على المحور", caption: "الجناح مضاءً من الداخل، يؤطّره زرع الحوض." },
      },
    },
  },
  services: {
    label: "الخدمات",
    heading: "العمارة، والداخل، والأرض من حولهما.",
    intro:
      "البيت وغرفه وحديقته مسألة واحدة. تصف هذه الصفحة كيف يمكن لاستوديو مثل أتيليه نَوْرة أن ينظّم عمله — والاستوديو متخيَّل ولا يقبل تكليفات.",
    covers: "ما تشمله",
    receive: "ما تحصل عليه",
    seeAlso: "انظرها في",
    items: [
      {
        id: "architecture",
        title: "العمارة",
        line: "بيوت جديدة، وإضافات، ومبانٍ للحدائق.",
        body: "نبدأ من الشمس والريح وشكل الأرض، ثم نرسم البيت الذي يجيب عنها. تُحسَم الكتلة والمقطع والظلّ قبل تصميم أيّ واجهة.",
        covers: ["قراءة الموقع ودراسة المناخ", "الكتلة والمفهوم الفراغي", "تطوير التصميم حتى مرحلة الترخيص", "التنسيق مع معماري محلّي مسؤول ومع المهندسين"],
        receive: ["رسومات المفهوم ونموذج ثلاثي الأبعاد للعمل", "دراسات الظلّ والشمس على مدار السنة", "مساقط ومقاطع وواجهات مطوَّرة", "مواصفات أوّلية للمواد"],
        project: "villa-rawda",
      },
      {
        id: "interiors",
        title: "التصميم الداخلي",
        line: "غرف ونجارة وضوء، تُرسم مع العمارة.",
        body: "نصمّم الداخل مع المبنى لا بعده: نجارة مدمجة من السنديان، وأسطح حجرية، وإضاءة تجعل المساء مقروءًا كالنهار.",
        covers: ["توزيع الغرف وتخطيط الأثاث", "النجارة والتخزين المدمج", "التشطيبات الداخلية وعيّناتها", "تصميم ضوء النهار وإضاءة المساء"],
        receive: ["مساقط وواجهات داخلية", "رسومات النجارة", "لوحة عيّنات للتشطيبات", "مخطط إضاءة مع أنواع المصابيح"],
        project: "dar-sahel",
      },
      {
        id: "landscape",
        title: "تنسيق المواقع",
        line: "أفنية وشرفات وماء وزرع.",
        body: "نخطّط للحديقة منذ الرسم الأول: أين تلقي الأشجار ظلّها، وأين يجري الماء، وأيّ المدرّجات تُستبقى. ونفضّل نباتات تناسب الصيف الجافّ.",
        covers: ["الأفنية والشرفات والممرّات", "المسابح والأحواض والسواقي", "مفاهيم زراعة للمناخ الجافّ", "جدران الاستناد والمدرّجات"],
        receive: ["مخطط تنسيق ولوحة نباتات", "تفاصيل الأعمال الصلبة", "عناصر الماء في المسقط والمقطع", "خطة مرحلية للزراعة"],
        project: "bustan-pavilion",
      },
    ],
    note: "أوصاف توضيحية لخدمات ممارسة متخيَّلة. لا تُعرض أيّ أتعاب أو مُدد أو نتائج.",
  },
  process: {
    label: "منهج العمل",
    heading: "خمس مراحل، من أول زيارة حتى الحديقة المزروعة.",
    intro: "تنتهي كلّ مرحلة بشيء يمكنك رؤيته والتعليق عليه. لا ننتقل إلى ما بعدها حتى تتّضح الرسومات السابقة لكلّ من حول الطاولة.",
    outputsLabel: "ما تراه",
    stages: [
      {
        title: "الإصغاء والموقع",
        body: "نمشي في الأرض في أوقات مختلفة من النهار، ونسجّل الشمس والمناظر والريح، ونكتب الموجز معًا: من يسكن هنا، وكيف، وفي أيّ فصل.",
        outputs: ["موجز مكتوب", "صور الموقع وملاحظات مسار الشمس", "قيود يُتحقَّق منها لدى الجهات المحلية"],
      },
      {
        title: "المفهوم",
        body: "خياران أو ثلاثة للكتلة، يُختبر كلّ منها في الظلّ والتوجيه. يُختار واحد ويُصقل حتى يصبح مفهومًا واحدًا.",
        outputs: ["نماذج للكتلة", "دراسات للشمس والظلّ", "مسقط ومقطع للمفهوم"],
      },
      {
        title: "تطوير التصميم",
        body: "تُرسم الغرف والفتحات والمواد والحديقة معًا، ويصبح النموذج الثلاثي الأبعاد المرجع المشترك لكلّ نقاش.",
        outputs: ["مساقط ومقاطع مطوَّرة", "نموذج ثلاثي الأبعاد قابل للاستكشاف", "عيّنات المواد"],
      },
      {
        title: "التفاصيل الفنية والتراخيص",
        body: "مع معماري محلّي مسؤول ومع المهندسين، يُجهَّز التصميم للترخيص ولتسعير المقاولين.",
        outputs: ["مجموعة رسومات الترخيص", "مواصفات أوّلية", "قائمة أسئلة للمقاولين"],
      },
      {
        title: "البناء والزراعة",
        body: "أثناء التنفيذ يجيب الاستوديو عن أسئلة الموقع ويراجع العيّنات. وتتبع الزراعةُ الفصول، وكثيرًا ما تأتي بعد اكتمال البيت.",
        outputs: ["ملاحظات زيارات الموقع", "اعتماد العيّنات", "تقويم للزراعة"],
      },
    ],
    faqLabel: "أسئلة",
    faq: [
      { q: "هل أتيليه نَوْرة ممارسة حقيقية؟", a: "لا. ابتكرت IYC الاستوديو ومشاريعه ومنهج العمل هذا لعرض تصميمي. لا شيء في هذا الموقع عرضٌ لخدمات." },
      { q: "هل صور المشاريع فوتوغرافية؟", a: "لا. صور المشاريع تصوّرات لنماذج ثلاثية الأبعاد إجرائية صُنعت لهذا الموقع، وبضع صور تحريرية موسومة حيث تظهر هي صور مفاهيمية مولَّدة بالذكاء الاصطناعي. لا يظهر فيها بيت أو موقع أو عميل حقيقي." },
      { q: "لماذا نعرض منهج عمل لاستوديو متخيَّل؟", a: "لأنّ موقع الاستوديو الموثوق يشرح كيف يجري العمل، لا كيف يبدو فقط. تُظهر هذه الصفحة كيف يمكن أن تُروى هذه الحكاية." },
    ],
  },
  studio: {
    label: "الاستوديو",
    heading: "ممارسة متخيَّلة، تبدأ من المناخ.",
    intro: [
      "ابتكرت IYC «أتيليه نَوْرة» لتُظهر كيف يمكن لاستوديو معماري أن يقدّم نفسه على الويب: بمشاريع تُقرأ على مهل، ونموذج يُستكشَف، وكتابة تشرح الفكرة الكامنة وراء الأشكال.",
      "عمله المتخيَّل بيوت وأفنية ومبانٍ للحدائق في أماكن حارّة مشمسة. وكلّ مشروع يبدأ من الأسئلة نفسها: أين الظلّ، وأين الماء، وأيّ الجدران ينبغي أن تكون ثقيلة؟",
    ],
    principlesLabel: "مبادئ",
    principles: [
      { title: "المناخ أولًا، ثم الشكل", body: "يُحسم التوجيه والظلّ وحركة الهواء قبل الأسلوب. المخطط الجيّد بتوجيه خاطئ ليس مخططًا جيّدًا." },
      { title: "مواد أقلّ، مستعملة جيّدًا", body: "تُختار كلّ مادة لعمل واحد وتُترك على صدقها. واللوحة القصيرة تعتّق معًا." },
      { title: "الحدائق غرف", body: "تنال الأفنية والشرفات العناية نفسها التي ينالها الداخل — ففيها تجري الحياة نصف العام." },
      { title: "النماذج حوارات", body: "نشارك النماذج الثلاثية الأبعاد مبكرًا وكثيرًا، لأنّ الناس يفهمون الفراغ بالتحرّك فيه." },
    ],
    nameLabel: "الاسم",
    name: "تستعيد «نَوْرة» الاسم القديم للكلس المستخدم في الجصّ: مادة تتنفّس، وتجفّ ببطء، وتلين مع الزمن. وهذا هو الطبع الذي منحناه للاستوديو.",
    notLabel: "ما لا يدّعيه هذا الموقع",
    not: ["لا مشاريع منفَّذة ولا جوائز ولا منشورات", "لا معماريين أو موظفين بأسمائهم", "لا عملاء ولا شهادات ولا أسعار", "لا عناوين حقيقية ولا عقارات للبيع"],
    imageAlt: "تصوّر مفاهيمي: جدار من مداميك الحجر الكلسي وباب من السنديان في ضوء العصر المنخفض.",
  },
  journal: {
    label: "المدوّنة",
    heading: "ملاحظات في المناخ والصنعة.",
    intro: "مقالات قصيرة تشرح الأفكار الكامنة وراء مفاهيم الاستوديو. كُتبت لهذا العرض؛ مبادئ عامة، لا نصائح فنية.",
    back: "كل المقالات",
    published: "مقالة",
    articles: {
      "courtyard-climate": {
        title: "الفناء أداةً مناخية",
        dek: "لماذا ما زال نمط تخطيطي قديم صالحًا لبيوت الأماكن الحارّة الجافّة — وكيف تستعمله فيلا الروضة.",
        kicker: "مقالة · المناخ",
        readTime: "٥",
        lead: "courtyard",
        leadAlt: "تصوّر مفاهيمي: فناء مبلَّط فيه شجرتا زيتون وساقية ضيّقة تقود إلى جناح المعيشة.",
        relatedProject: "villa-rawda",
        figCaptions: {
          courtyard: "فناء فيلا الروضة، بنظرة شمالًا نحو جناح المعيشة. تصوّر إجرائي.",
          aerial: "من الأعلى: ثلاثة أجنحة حول الفناء، والمسبح يمدّ المحور جنوبًا.",
          terrace: "شرفة المسبح عند الطرف الجنوبي المفتوح من الفناء.",
        },
        body: [
          { t: "p", text: "الفناء أبسط أداة مناخية يمكن أن يمتلكها بيت. أدِر الغرف إلى الداخل حول فراغ مفتوح، واجعل هذا الفراغ صغيرًا بما يكفي ليبقى مظلّلًا معظم النهار، فتحصل على جيب من الهواء يتصرّف على نحو مختلف عن الشارع أو الحقل المكشوف في الخارج." },
          { t: "h", text: "الظلّ أولًا" },
          { t: "p", text: "في الفناء الضيّق تظلّل الجدرانُ الأرضَ معظم الصباح والعصر. والبلاط المظلَّل يبقى أبرد من البلاط المعرَّض للشمس، والهواء فوقه أبرد كذلك. أضف شجرة فيتعمّق الأثر: تعترض الأوراق الضوء قبل أن يبلغ الحجر." },
          { t: "p", text: "لهذا ليس فناء فيلا الروضة مرجًا بل غرفة مظلّلة: شجرتا زيتون في أحواض مرتفعة، وعريشة من الألواح على الحافة الشمالية، وبلاط فاتح يعكس الضوء إلى الغرف من دون أن يختزن كثيرًا من الحرارة." },
          { t: "img", img: "courtyard" },
          { t: "h", text: "الكتلة والليل" },
          { t: "p", text: "الجدران الحجرية السميكة بطيئة؛ تمتصّ الحرارة نهارًا وتطلقها بعد ساعات. وفي المناخات التي تبرد فيها الليالي كثيرًا عن النهار يكون هذا التأخير مفيدًا: تبقى الغرف مريحة طوال العصر، وتُطرد الحرارة المختزنة بفتح البيت بعد الغروب." },
          { t: "q", text: "الفناء لا يحارب المناخ؛ إنه يستعير الليل ويُنفقه في النهار." },
          { t: "p", text: "ويعين الفناءُ على هذا التبريد الليلي. فالهواء البارد يستقرّ في الفراغ المحصور، والغرف المنفتحة عليه من جهة وعلى حديقة أو نافذة عالية من الجهة الأخرى يمكن تهويتها عبر عمقها كلّه." },
          { t: "h", text: "الماء، باعتدال" },
          { t: "p", text: "للماء الجاري أثر منعش حتى بكميات صغيرة، وتضيف الساقية الضيّقة أو الحوض الضحل صوتًا وانعكاسًا. تستعمل فيلا الروضة خطًّا واحدًا من الماء: ساقية تعبر الفناء وتمتدّ إلى المسبح، فتربط قلب البيت المحميّ بالمشهد المفتوح." },
          { t: "img", img: "aerial" },
          { t: "h", text: "ما يطلبه من المخطط" },
          { t: "p", text: "يطلب مخطط الفناء انضباطًا. فالحركة تميل إلى الدوران حول الحافة، فيجب أن تكون الغرف رفيعة بما يكفي لتُضاء وتُهوّى من جهتين. والزوايا تحتاج عناية. ولا بدّ أن يتّجه الفناء الاتجاه الصحيح: في فيلا الروضة ينفتح جنوبًا نحو المسبح، بينما تواجه جدران الحجر الكلسي المصمتة الشمال والغرب." },
          { t: "p", text: "لا جديد في شيء من هذا، وهذا جزء من المقصود. فالفناء من أقدم الأجوبة عن العيش في الحرّ، وما زال من أجملها." },
        ],
      },
      "five-materials": {
        title: "خمس مواد، لا أكثر",
        dek: "عن اختيار لوحة قصيرة، وإعطاء كلّ مادة عملًا واحدًا، وترك الباقي للضوء.",
        kicker: "مقالة · المواد",
        readTime: "٤",
        lead: "detail",
        leadAlt: "تصوّر مفاهيمي: مداميك من الحجر الكلسي وباب من السنديان في ضوء مائل.",
        relatedProject: "villa-rawda",
        figCaptions: {
          detail: "الحجر الكلسي والسنديان عند العتبة الغربية لفيلا الروضة. تصوّر إجرائي.",
          living: "أرضية وسقف من السنديان، وجصّ كلسي، وتزجيج بإطارات برونزية في جناح المعيشة.",
          bustan_detail: "الانضباط نفسه في جناح البستان: تراب وآجرّ وسنديان.",
        },
        body: [
          { t: "p", text: "تُبنى فيلا الروضة، في مفهومها، من خمس مواد: حجر كلسي دافئ، وسنديان مزيَّت، وجصّ كلسي، وبرونز داكن، وزيتون وماء في الحديقة. القائمة قصيرة عن قصد." },
          { t: "h", text: "لكلّ مادة عمل واحد" },
          { t: "p", text: "يبني الحجر الكلسي الجدران الثقيلة والشرفة. ويصنع السنديان الأرضيات والأسقف والشرائح التي ترشّح الضوء. ويكسو الجصّ الكلسي القواطع الداخلية. ويؤطّر البرونزُ الزجاج. ويصنع الزرعُ والماء الحديقة. حين يكون لكلّ مادة دور واضح يسهل أن يُقرأ البيت — فتعرف ما الإنشاء، وما الجلد، وما الأثاث." },
          { t: "img", img: "detail" },
          { t: "h", text: "مواد تعتّق معًا" },
          { t: "p", text: "يتأثّر الحجر الطبيعي بالطقس، ويشيب الخشب المزيَّت في الخارج ويغمق في الداخل، ويلين الجصّ الكلسي عند الحواف، ويكتسب البرونز طبقة من القِدَم. ليس شيء من هذا عيبًا؛ إنه المادة تستقرّ في مكانها. واللوحة القصيرة تعتّق كعائلة، لا كمجموعة من الأسطح المتفرّقة." },
          { t: "q", text: "اللوحة القصيرة ليست تقشّفًا، بل طريقة لإفساح المكان للضوء." },
          { t: "h", text: "الضوء يقوم بالعمل" },
          { t: "p", text: "لأنّ الأسطح قليلة وهادئة، يصبح تبدّل الضوء هو الحدث: ظلال الشرائح تعبر أرضية السنديان، وشمس المساء على مداميك الحجر، وانعكاسات الساقية على جدار من الجصّ. اللوحة هي المسرح، والضوء هو العرض." },
          { t: "img", img: "living" },
          { t: "p", text: "والقاعدة نفسها تشكّل المفاهيم الأخرى. فدار الساحل طلاء كلسي أبيض وحجر خشن وسنديان، وجناح البستان تراب وآجرّ وسنديان، والماء على محوره. أماكن مختلفة، والاعتدال نفسه." },
        ],
      },
    },
  },
  contact: {
    label: "تواصل",
    heading: "خطّط لموجزك، ثم ابدأ محادثة حقيقية.",
    intro:
      "أتيليه نَوْرة استوديو متخيَّل، لذا لا تستطيع هذه الصفحة استقبال الاستفسارات — ولا تتظاهر بذلك. بدلًا من ذلك تساعدك على صياغة موجز لمشروعك تحتفظ به، وتدلّك على الفريق الذي بنى هذا الموقع.",
    demoTitle: "تريد موقعًا كهذا لممارستك أو مشروعك؟",
    demoBody: "تصمّم IYC وتطوّر عروضًا تفاعلية للمعماريين والمطوّرين والعلامات. هذا العرض لا يجمع أيّ بيانات ولا يرسل أيّ رسائل.",
    plannerLabel: "مخطِّط الموجز",
    plannerHeading: "ارسم مشروعك في أربعة أسئلة.",
    plannerIntro: "تبقى اختياراتك في علامة التبويب هذه. لا يُرسَل شيء ولا يُخزَّن ولا يُتتبَّع؛ انسخ الملخّص إن أردت الاحتفاظ به.",
    qType: "ماذا تخطّط؟",
    types: ["بيت جديد", "جناح حديقة", "تجديد داخلي", "حديقة أو فناء"],
    qStage: "أين أنت الآن؟",
    stages: ["مجرّد فكرة", "لديّ موقع", "التصميم جارٍ"],
    qSetting: "ما طبيعة المكان؟",
    settings: ["ريف", "ساحل", "بلدة أو مدينة", "لم يُحسم بعد"],
    qPriorities: "ما الأهمّ لديك؟",
    priorities: ["الظلّ وغرف باردة", "فناء أو شرفة", "ماء في الحديقة", "الخصوصية", "مواد طبيعية", "مكان للضيوف"],
    summary: "موجزك",
    summaryEmpty: "اختر إجابة واحدة على الأقلّ ليظهر الملخّص.",
    copy: "انسخ الملخّص",
    copied: "نُسخ إلى الحافظة.",
    copyFailed: "النسخ غير متاح في هذا المتصفّح؛ حدّد النص بدلًا من ذلك.",
    clear: "ابدأ من جديد",
    privacy: "لا شيء يغادر هذه الصفحة.",
    briefLines: { type: "المشروع", stage: "المرحلة", setting: "المكان", priorities: "الأولويات", none: "—" },
    prepareLabel: "قبل أيّ لقاء أوّل",
    prepare: [
      "مخطط للموقع أو رابط خريطة، مع تحديد الشمال",
      "صور للموقع في أوقات مختلفة من النهار",
      "قائمة بالغرف وكم مرّة تُستعمل كلّ منها",
      "ثلاث صور لأماكن تحبّها، ولماذا",
    ],
  },
  demo: {
    label: "عن هذا العرض",
    heading: "ما الحقيقي هنا، وما ليس كذلك.",
    intro: "هذا الموقع عرض مفاهيمي من IYC، صُمّم ليبدو كموقع استوديو حقيقي، لذلك من المهمّ أن نوضّح ما هو.",
    sections: [
      { title: "استوديو ومشاريع متخيَّلة", body: "«أتيليه نَوْرة» و«فيلا الروضة» و«دار الساحل» و«جناح البستان» كلّها مبتكَرة. ليست أعمالًا لعملاء، ولا قوائم عقارية، ولا تصاميم قابلة للتنفيذ. المخططات والأرقام تخطيطية وتقديرية." },
      { title: "كيف صُنعت الصور", body: "معارض المشاريع وصور المستكشف الثابتة وسائر صور المشاريع تصوّراتٌ لنماذج ثلاثية الأبعاد إجرائية وُلِّدت في Blender بنصوص برمجية ضمن هذا المشروع، وتُوسَم بأنها تصوّرات. أمّا أربع صور تحريرية — صورة رأس الصفحة الرئيسية، وصورتا رأس دار الساحل وجناح البستان وبطاقتاهما، وصورة خدمة التصميم الداخلي — فهي صور مفاهيمية مولَّدة بالذكاء الاصطناعي قدّمها صاحب المشروع (توليد الصور في ChatGPT). إنها انطباعات لا تصوّرات للنماذج، وكلّ منها موسومة حيث تظهر. لا صور فوتوغرافية، ولا صور أرشيفية، ولا نماذج من أطراف أخرى." },
      { title: "النموذج الثلاثي الأبعاد", body: "يُولَّد نموذج فيلا الروضة ومخططها من ملف بيانات واحد، فيتطابقان دائمًا. لا يُحمَّل النموذج إلّا حين تصل إليه، وتعمل الصفحة من دون WebGL." },
      { title: "الخصوصية", body: "لا ملفات تعريف ارتباط، ولا تحليلات، ولا متتبّعات، ولا نماذج. يعمل مخطِّط الموجز كلّيًا في متصفّحك ولا يرسل شيئًا. والروابط الخارجية تذهب إلى iyc.global فقط." },
      { title: "الخطوط والتراخيص", body: "Instrument Serif وIBM Plex Sans وIBM Plex Sans Arabic وNoto Naskh Arabic، بموجب رخصة SIL المفتوحة للخطوط، ومستضافة ذاتيًا. ويُحفظ سجلّ كامل للأصول في مستودع المشروع (ASSET_LICENSES.md)." },
    ],
  },
  footer: {
    tagline: "عمارة وتصميم داخلي وتنسيق مواقع للأماكن الحارّة المشمسة — استوديو متخيَّل.",
    work: "الأعمال",
    studioCol: "الاستوديو",
    journalCol: "المدوّنة",
    contactCol: "تواصل",
    demo: "عن هذا العرض",
    legal: "أتيليه نَوْرة متخيَّل. عرض مفاهيمي من IYC — ليس ممارسة حقيقية ولا عقارًا ولا عرضًا تجاريًا.",
    top: "العودة إلى الأعلى",
    privacy: "لا ملفات تعريف ارتباط، ولا تتبّع، ولا نماذج.",
    navLabel: "روابط التذييل",
  },
  notFound: { heading: "هذه الصفحة غير موجودة.", body: "قد يكون الرابط قديمًا. المشاريع والمدوّنة مكان جيّد للمتابعة.", home: "إلى الصفحة الرئيسية" },
};

export const site: Record<Locale, SiteDict> = { en, ar };
