export type SlideTone = "light" | "dark";

export interface RealProduct {
  id: string;
  title: string;
  keynoteLine: string;
  description: string;
  impactLead: string;
  impactSub: string;
  impact: string;
  image?: string;
  video?: string;
  slides?: string[];
  stageTone: SlideTone;
  isLandscapeDeck?: boolean;
}

export interface RealCompany {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  role: string;
  region: string;
  tenure?: string;
  act: "Consumer Scale" | "Regulated 0 to 1" | "AI & Security";
  milestone: string;
  shortProof: string;
  isCurrent?: boolean;
  products: RealProduct[];
}

export interface KeynoteStat {
  id: string;
  target: number;
  suffix: string;
  label: string;
  context: string;
}

export interface LeadershipPillar {
  title: string;
  statement: string;
  receipt: string;
}

export const SITE_PROFILE = {
  name: "Joe Hsia",
  titleEyebrow: "Design Leadership · Consumer · Enterprise · AI",
  titleThesis: "Design leadership where scale, craft, and AI meet.",
  currentRole: "Sr. Director, Product Design (AI)",
  currentCompany: "HackerOne",
  currentCompanyUrl: "https://www.hackerone.com",
  slide03HeadlineTop: "I shape product strategy",
  slide03HeadlineAccent: "and build design teams",
  slide03LeadAccent: "Today at HackerOne,",
  slide03LeadBody:
    "I lead a global design team driving the transition to an AI-native platform, rethinking how customers accomplish their most complex work through intelligent workflows and automation.",
  slide03Footer:
    "22 years across consumer, health, and enterprise product design",
  closingLine: "Let's build what's next.",
  closingSub:
    "Open to conversations on executive design leadership, AI products, and building design organizations.",
  linkedin: "https://www.linkedin.com/in/joehsia",
  email: "mailto:jhsia314@gmail.com",
  emailText: "jhsia314@gmail.com",
};

export const KEYNOTE_STATS: KeynoteStat[] = [
  {
    id: "years",
    target: 22,
    suffix: "",
    label: "years leading product & design",
    context: "Consumer tech, health, and enterprise SaaS",
  },
  {
    id: "users",
    target: 2,
    suffix: "B+",
    label: "people reached at global scale",
    context: "Facebook, Instagram, Google & Yahoo",
  },
  {
    id: "org",
    target: 40,
    suffix: "",
    label: "largest design org built & led",
    context: "APAC UX org & 0 to 20 build at Verily",
  },
];

export const LEADERSHIP_PILLARS: LeadershipPillar[] = [
  {
    title: "Product direction",
    statement:
      "I help teams decide which customer problems to solve and where the business has room to grow.",
    receipt: "Verily 3-year vision · SafeX 0 to GA",
  },
  {
    title: "Design craft",
    statement:
      "I stay close to the work, from how products fit together to how a single interaction feels.",
    receipt: "Meta Top of Feed · Yahoo FUJI (18+ products)",
  },
  {
    title: "Team leadership",
    statement:
      "I build new teams and lead established ones, coaching designers and managers as they take on more responsibility.",
    receipt: "0 to 20 at Verily · 40-person APAC org",
  },
];

/* Chronological left-to-right for Slide 02 Trajectory */
export const CAREER_CHAPTERS: RealCompany[] = [
  {
    id: "yahoo",
    slug: "yahoo",
    name: "Yahoo",
    shortName: "Yahoo",
    role: "Director of UX, APAC",
    region: "APAC",
    act: "Consumer Scale",
    milestone: "18+ products",
    shortProof:
      "Led up to a 40-person APAC UX org and built the global FUJI Design System (~70% adoption in one year).",
    products: [
      {
        id: "fuji",
        title: "FUJI Design System",
        keynoteLine:
          "Yahoo's global design system, color architecture, and Orb identity across 18+ verticals.",
        description:
          "Built Yahoo's global design system from the ground up, unifying design across mobile, web, and tablet. Defined core principles, created a scalable color architecture, and introduced the \"Orb\" visual identity adopted across 18+ verticals. Shipped a full component library, motion system, and documentation platform, driving consistent UX across Mail, News, Finance, Sports, Messenger, and APAC products.",
        impactLead: "~70%",
        impactSub: "adoption in 1 yr · +64% feed",
        impact:
          "~70% adoption across all Yahoo products within one year, +24% engagement across News, Sports, Finance, and E-Commerce, +64% feed engagement",
        slides: [
          "/work/fuji/slide-2.png",
          "/work/fuji/slide-5.png",
          "/work/fuji/slide-7.png",
          "/work/fuji/slide-13.png",
          "/work/fuji/slide-19.png",
          "/work/fuji/slide-24.png",
          "/work/fuji/slide-44.png",
          "/work/fuji/slide-48.png",
        ],
        stageTone: "dark",
        isLandscapeDeck: true,
      },
    ],
  },
  {
    id: "google",
    slug: "google",
    name: "Google",
    shortName: "Google",
    role: "Senior UX Design Manager",
    region: "Shanghai, SG",
    act: "Consumer Scale",
    milestone: "12.3M / mo 1",
    shortProof:
      "Shipped Google's first WeChat Mini Program in 3 months, co-led Smart Stories with Disney, and launched Google Pay in Singapore.",
    products: [
      {
        id: "guess-my-sketch",
        title: "Guess My Sketch",
        keynoteLine:
          "Google's first WeChat Mini Program: concept to 12.3M players in month one.",
        description:
          "Google needed a way to put AI into the hands of a billion people in China, on a platform it had never shipped on before. Led the Shanghai product and design team to build the first Google WeChat Mini Program from concept to launch in three months, a social drawing game where players sketched everyday objects for Google AI to guess. Six weeks later, shipped a live multiplayer Battle Royale mode on stage at Google Developer Day.",
        impactLead: "12.3M",
        impactSub: "users in month 1 · 100M+ sessions",
        impact:
          "12.3M users in the first month, 100M+ sessions in six weeks, 1.5M DAU sustained, 63% of players associated the product with Google AI",
        slides: [
          "/work/guess-my-sketch/5.png",
          "/work/guess-my-sketch/9.png",
          "/work/guess-my-sketch/7.png",
          "/work/guess-my-sketch/8.png",
          "/work/guess-my-sketch/6.png",
          "/work/guess-my-sketch/10.png",
          "/work/guess-my-sketch/11.png",
        ],
        stageTone: "light",
        isLandscapeDeck: false,
      },
      {
        id: "smart-stories",
        title: "Smart Stories",
        keynoteLine:
          "Voice-driven storytelling turning speech into animated worlds, expanded globally with Disney.",
        description:
          "69 million children in China are left behind while parents work, and technology had become a wedge rather than a bond. Co-led the vision and design for a voice-driven storytelling app that turned speech into animated worlds, pairing natural language understanding with delightfully hand-drawn illustrations so parents and kids could spark creativity together. Sponsored external user research in China, drove 0-to-dogfood, and advocated for a global expansion beyond the China Next Billion Users launch.",
        impactLead: "Disney",
        impactSub: "global launch partnership",
        impact:
          "New family-tech product direction for China NBU, expanded into a global initiative in partnership with Disney on launch content",
        slides: [
          "/work/smart-stories/2.png",
          "/work/smart-stories/9.png",
          "/work/smart-stories/14.png",
          "/work/smart-stories/13.png",
          "/work/smart-stories/7.png",
          "/work/smart-stories/10.png",
          "/work/smart-stories/11.png",
        ],
        stageTone: "light",
        isLandscapeDeck: false,
      },
      {
        id: "google-pay",
        title: "Google Pay",
        keynoteLine:
          "Unified China NBU payments into global Google Pay and contributed to the Singapore launch.",
        description:
          "Led the UX transition of Google China's NBU payments into Google Pay, consolidating fragmented experiences into a unified global platform. Drove end-to-end design across onboarding, payments, and core flows to ensure continuity and scalability. Contributed to the launch of the Google Pay app in Singapore, adapting the product for local market needs and enabling a seamless payments experience for a new region.",
        impactLead: "SG Launch",
        impactSub: "unified global payments UX",
        impact:
          "Launched Google Pay in Singapore; consolidated China NBU UX team into the global Google Payments team",
        slides: [
          "/work/google-pay/four-phones.webp",
          "/work/google-pay/two-phones.webp",
          "/work/google-pay/hero.png",
        ],
        stageTone: "light",
        isLandscapeDeck: true,
      },
    ],
  },
  {
    id: "meta",
    slug: "meta",
    name: "Meta",
    shortName: "Meta",
    role: "Product Design Leader, Family of Apps",
    region: "Bay Area",
    act: "Consumer Scale",
    milestone: "2B+ users",
    shortProof:
      "Reconciled the top of the Facebook feed (+10% daily engagement across 2B+ users) and unified cross-app stories and messaging.",
    products: [
      {
        id: "top-of-feed",
        title: "Top of Feed",
        keynoteLine:
          "Reconciled Stories, Messaging, Rooms, and Live Video into one coherent hierarchy above the feed.",
        description:
          "The top of the Facebook feed had become a battleground. Stories, Messaging, Rooms, IG Stories, and Live Video were all shipping on their own logic, each competing for the most valuable real estate in the app. Led the work end to end, from strategy through design to engineering, reconciling them into one coherent hierarchy that defined what belongs above the feed, and why.",
        impactLead: "+10%",
        impactSub: "daily engagement · 2B+ users",
        impact:
          "10% increase in daily engagement across 2B+ users, launched in 16 countries",
        video: "/work/Facebook_TopOfFeed.mp4",
        stageTone: "light",
      },
      {
        id: "reader",
        title: "Reader",
        keynoteLine:
          "Unified story reading across Instagram and Facebook while preserving what worked on each.",
        description:
          "Unified the story reading experience across Instagram and Facebook, solving for divergent interaction patterns while preserving what worked on each platform.",
        impactLead: "500M+",
        impactSub: "daily active users",
        impact:
          "Unified cross-platform experience used by 500M+ daily active users",
        slides: [
          "/work/meta/readers/slide-03.jpg",
          "/work/meta/readers/slide-04.jpg",
          "/work/meta/readers/slide-05.jpg",
          "/work/meta/readers/slide-07.jpg",
          "/work/meta/readers/slide-10.jpg",
          "/work/meta/readers/slide-13.jpg",
          "/work/meta/readers/slide-15.jpg",
          "/work/meta/readers/slide-16.jpg",
          "/work/meta/readers/slide-17.jpg",
          "/work/meta/readers/slide-20.jpg",
        ],
        stageTone: "light",
        isLandscapeDeck: true,
      },
      {
        id: "messaging-in-blue",
        title: "Messaging in Blue",
        keynoteLine:
          "Brought messaging back inside Facebook, reaching 200M+ users in month one.",
        description:
          "Led the strategy and design to bring messaging back inside the Facebook app as a first-class experience. Partnered with Research and Data Science to redefine how people communicate without leaving the app.",
        impactLead: "200M+",
        impactSub: "users in month one",
        impact:
          "200M+ users messaging inside Facebook within the first month of launch",
        slides: [
          "/work/meta/messaging/01.jpg",
          "/work/meta/messaging/02.jpg",
          "/work/meta/messaging/03.jpg",
          "/work/meta/messaging/04.jpg",
          "/work/meta/messaging/05.jpg",
          "/work/meta/messaging/06.jpg",
          "/work/meta/messaging/07.jpg",
          "/work/meta/messaging/08.jpg",
        ],
        stageTone: "light",
        isLandscapeDeck: true,
      },
    ],
  },
  {
    id: "verily",
    slug: "verily",
    name: "Verily (Alphabet)",
    shortName: "Verily",
    role: "Head of UX, Clinical Studies Platform",
    region: "Bay Area",
    act: "Regulated 0 to 1",
    milestone: "0 to 20 org",
    shortProof:
      "Built Verily's UX practice from zero to 20 people and drove a 3-year vision adopted across Alphabet stakeholders.",
    products: [
      {
        id: "verily-vision",
        title: "Platform Vision",
        keynoteLine:
          "A 3-year product north star that earned regulatory, clinical, and executive buy-in.",
        description:
          "Clinical and regulatory audiences don't default to trusting design. Crafted and evangelized a 3-year product vision, aligning design, product, and engineering around a shared north star at one of Alphabet's most complex and regulated organizations. Championed a storytelling culture that reframed design's role from pixel-level execution to strategic influence, earning sustained buy-in from regulatory, clinical, and executive stakeholders, and becoming the foundation for how the design org earned its seat at the table.",
        impactLead: "3-Year",
        impactSub: "north star adopted across XFN",
        impact:
          "3-year product vision adopted across design, product, and engineering; storytelling practice recognized as a driver of executive and cross-functional alignment",
        slides: [
          "/work/verily/vision/slide-03.jpg",
          "/work/verily/vision/slide-04.jpg",
          "/work/verily/vision/slide-11.jpg",
          "/work/verily/vision/slide-15.jpg",
          "/work/verily/vision/slide-17.jpg",
          "/work/verily/vision/slide-24.jpg",
          "/work/verily/vision/slide-30.jpg",
          "/work/verily/vision/slide-39.jpg",
          "/work/verily/vision/slide-41.jpg",
        ],
        stageTone: "dark",
        isLandscapeDeck: true,
      },
      {
        id: "clinical-studies-platform",
        title: "Clinical Studies Platform",
        keynoteLine:
          "Built a 20-person UX org from zero and shipped the end-to-end clinical study lifecycle platform.",
        description:
          "Verily's Clinical Studies Platform sits at the intersection of clinical research, data science, and participant experience, a domain where design had almost no precedent and very high stakes. Led the 0-to-1 UX build for a platform that orchestrates the full lifecycle of a clinical study: participant recruitment, data collection, researcher workflows, and regulatory reporting. Built and led a 20-person UX org from the ground up, embedding design into platform and systems thinking across data, research, and participant workflows. Introduced design sprints and rapid prototyping to shift engineering cadence and accelerate decision-making.",
        impactLead: "0 → 20",
        impactSub: "UX org built from scratch",
        impact:
          "Built Verily's UX practice from zero, scaling to 20 people and shipping the foundational Clinical Studies Platform across multiple active research programs",
        slides: [
          "/work/verily/e2e/slide-04.jpg",
          "/work/verily/e2e/slide-08.jpg",
          "/work/verily/e2e/slide-16.jpg",
          "/work/verily/e2e/slide-20.jpg",
          "/work/verily/e2e/slide-27.jpg",
          "/work/verily/e2e/slide-37.jpg",
          "/work/verily/e2e/slide-49.jpg",
          "/work/verily/e2e/slide-56.jpg",
          "/work/verily/e2e/slide-59.jpg",
        ],
        stageTone: "dark",
        isLandscapeDeck: true,
      },
    ],
  },
  {
    id: "safe-security",
    slug: "safe",
    name: "Safe Security",
    shortName: "Safe",
    role: "VP of Product Design",
    region: "Bay Area",
    act: "AI & Security",
    milestone: "300+ enterprises",
    shortProof:
      "Shipped Safe's first AI-native product zero to GA across 300+ enterprises and lifted engagement 40%.",
    products: [
      {
        id: "ai-vendor-risk",
        title: "AI Vendor Risk",
        keynoteLine:
          "Reconciled vendor claims, contract terms, and observed usage into one continuous view of AI risk.",
        description:
          "Enterprises are racing to adopt AI vendors they cannot fully vet. Led the design of a system that reconciles what vendors claim, what contracts allow, and what users actually do into one continuous, decision-ready view of AI vendor risk.",
        impactLead: "+40%",
        impactSub: "platform engagement · renewals",
        impact:
          "40% lift in platform engagement, directly tied to enterprise renewal pipeline",
        image: "/work/Safe_TPRM.png",
        stageTone: "dark",
      },
      {
        id: "safex",
        title: "SafeX",
        keynoteLine:
          "Safe's first AI-native product: from passive monitoring to answer-driven security decisions.",
        description:
          "We built SafeX for enterprise security teams responsible for making critical decisions in complex environments. Led the vision, design, and launch of Safe's first AI-native product, shifting from monitoring to an answer-driven experience that surfaces what matters, explains why it matters, and recommends what to do next. Defined the interaction model and trust patterns for AI-generated insights, delivered end to end from zero to GA.",
        impactLead: "300+",
        impactSub: "enterprises live on SafeX",
        impact:
          "Safe's first AI-native product, shipped zero to GA with 300+ enterprises now on SafeX",
        slides: [
          "/work/safex/1.png",
          "/work/safex/2.png",
          "/work/safex/3.png",
          "/work/safex/4.png",
          "/work/safex/5.png",
        ],
        stageTone: "dark",
        isLandscapeDeck: false,
      },
    ],
  },
  {
    id: "hackerone",
    slug: "hackerone",
    name: "HackerOne",
    shortName: "HackerOne",
    role: "Sr. Director, Product Design (AI)",
    region: "Global",
    act: "AI & Security",
    milestone: "Current",
    shortProof:
      "Leading a global design team driving the transition to an AI-native platform through intelligent workflows and automation.",
    isCurrent: true,
    products: [],
  },
];

/* Reverse chronological for the work slides (most recent shipped work first) */
export const WORK_COMPANIES: RealCompany[] = [...CAREER_CHAPTERS]
  .reverse()
  .filter((c) => c.products.length > 0);
