export type SlideTone = "light" | "dark";

export type CompanyLayoutVariant = "split" | "cinema-top";

export interface RealProduct {
  id: string;
  title: string;
  keynoteLine: string;
  description: string;
  impactLead: string;
  impactSub: string;
  impactDetail?: string;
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
  layoutVariant: CompanyLayoutVariant;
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
    "I lead a global design team shifting the platform to an AI-native foundation, turning complex security work into intelligent, trustworthy workflows.",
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
      "I align product, engineering, and executives on which customer problems to solve and where the business can grow.",
    receipt: "Verily 3-year vision · SafeX 0 to GA",
  },
  {
    title: "Design craft",
    statement:
      "I stay close to the work, from cross-product architecture down to how a single interaction feels.",
    receipt: "Meta Top of Feed · Yahoo FUJI (18+ products)",
  },
  {
    title: "Team leadership",
    statement:
      "I build teams from zero and scale established orgs, coaching designers and managers into larger scope.",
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
      "Led a 40-person APAC UX org and built the global FUJI Design System across 18+ product verticals.",
    layoutVariant: "cinema-top",
    products: [
      {
        id: "fuji",
        title: "FUJI Design System",
        keynoteLine:
          "Yahoo's global design system and Orb identity unifying 18+ mobile, web, and tablet verticals.",
        description:
          "Fragmented product teams across Mail, News, Finance, Sports, and APAC were shipping incompatible interfaces. I initiated and drove the system from first principles, defining the color architecture, component library, motion language, and documentation platform so teams could ship coherently at global speed.",
        impactLead: "~70%",
        impactSub: "product adoption in year one",
        impactDetail:
          "+24% engagement across News, Sports, Finance, and E-Commerce; +64% feed engagement.",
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
    layoutVariant: "split",
    products: [
      {
        id: "guess-my-sketch",
        title: "Guess My Sketch",
        keynoteLine:
          "Google's first WeChat Mini Program, taken from concept to viral social AI play in three months.",
        description:
          "Google needed an authentic way to put AI in front of a billion people in China on a platform it had never shipped on. I led the Shanghai product and design team to turn sketch recognition into a playful social loop, then followed six weeks later with a live multiplayer Battle Royale mode launched on stage at Google Developer Day.",
        impactLead: "12.3M",
        impactSub: "players in month one",
        impactDetail:
          "100M+ sessions in six weeks, 1.5M sustained DAU, and 63% player association with Google AI.",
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
          "Voice-driven storytelling turning parent and child speech into animated, illustrated worlds.",
        description:
          "To help separated working parents bond with young children in China, I co-led the vision and design pairing natural language understanding with hand-drawn illustration. I sponsored external field research, drove the team from zero to dogfood, and pitched the global expansion that unlocked a launch content partnership with Disney.",
        impactLead: "Disney",
        impactSub: "global launch partnership",
        impactDetail:
          "Established a new family-tech product direction beyond China Next Billion Users.",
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
          "Consolidated regional payments UX into global Google Pay and helped launch the Singapore app.",
        description:
          "I led the UX transition of Google China's NBU payments team into the global Google Payments org, aligning fragmented onboarding and transaction flows under one architecture while adapting core experiences for the Singapore market launch.",
        impactLead: "SG Launch",
        impactSub: "unified global payments UX",
        impactDetail:
          "Integrated China NBU UX into global Google Payments with zero continuity loss.",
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
    layoutVariant: "split",
    products: [
      {
        id: "top-of-feed",
        title: "Top of Feed",
        keynoteLine:
          "Unified Stories, Messaging, Rooms, and Live Video into one coherent hierarchy above the Facebook feed.",
        description:
          "Five independent orgs were competing for the most valuable real estate in the Facebook app, shipping conflicting patterns on top of one another. I led the cross-org strategy, design framework, and engineering alignment to establish clear rules for what belongs above the feed and why.",
        impactLead: "+10%",
        impactSub: "daily engagement · 2B+ users",
        impactDetail: "Shipped globally across 16 launch markets.",
        video: "/work/Facebook_TopOfFeed.mp4",
        stageTone: "light",
      },
      {
        id: "reader",
        title: "Reader",
        keynoteLine:
          "Unified story reading across Instagram and Facebook without erasing what made each app feel native.",
        description:
          "Consumption patterns had diverged across both apps, creating friction for creators and viewers alike. I led the interaction convergence strategy to align core navigation and playback while preserving platform-specific ergonomics.",
        impactLead: "500M+",
        impactSub: "daily active readers",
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
          "Brought messaging back inside the Facebook app as a seamless, first-class communication layer.",
        description:
          "Switching apps broke conversational momentum around shared content. Partnering closely with Research and Data Science, I led the design strategy to reintroduce in-app messaging cleanly without bloating core navigation.",
        impactLead: "200M+",
        impactSub: "active users in month one",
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
    layoutVariant: "cinema-top",
    products: [
      {
        id: "verily-vision",
        title: "Platform Vision",
        keynoteLine:
          "A 3-year product north star that earned clinical, regulatory, and Alphabet executive buy-in.",
        description:
          "In a highly regulated life-sciences org, design was initially viewed as late-stage visual polish. I crafted and evangelized an end-to-end narrative prototype that reframed design as a strategic partner, aligning clinical, regulatory, product, and engineering leadership around one multi-year roadmap.",
        impactLead: "3-Year",
        impactSub: "north star adopted org-wide",
        impactDetail:
          "Established storytelling as an executive alignment tool and earned UX a permanent leadership seat.",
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
          "Zero-to-one platform orchestrating participant recruitment, data collection, and regulatory reporting.",
        description:
          "Clinical studies relied on brittle, disconnected tools with high compliance risk. I hired and built the 20-person UX organization from scratch, embedding design sprints and rapid prototyping into engineering cadence to ship one unified platform across active research programs.",
        impactLead: "0 -> 20",
        impactSub: "UX org built from zero",
        impactDetail:
          "Shipped the foundational lifecycle platform powering multiple live clinical studies.",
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
    layoutVariant: "split",
    products: [
      {
        id: "safex",
        title: "SafeX",
        keynoteLine:
          "Shifted enterprise security teams from passive dashboards to answer-driven AI decisions.",
        description:
          "Security leaders were drowning in telemetry without clear prioritization. I led the zero-to-GA vision, interaction model, and trust patterns for Safe's first AI-native product, designing an experience that surfaces what matters, explains why, and recommends concrete next actions.",
        impactLead: "300+",
        impactSub: "enterprises live on SafeX",
        impactDetail:
          "Delivered end to end from initial concept to general availability.",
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
      {
        id: "ai-vendor-risk",
        title: "AI Vendor Risk",
        keynoteLine:
          "Reconciled vendor claims, contract terms, and observed usage into one continuous risk view.",
        description:
          "Enterprises adopting third-party AI tools lacked visibility between what vendors promised and what employees actually used. I led the product architecture turning fragmented questionnaires and telemetry into a single decision-ready workflow for security and procurement teams.",
        impactLead: "+40%",
        impactSub: "platform engagement lift",
        impactDetail: "Directly tied to enterprise renewal pipeline.",
        image: "/work/Safe_TPRM.png",
        stageTone: "dark",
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
    layoutVariant: "split",
    products: [],
  },
];

/* Reverse chronological for the work slides (most recent shipped work first) */
export const WORK_COMPANIES: RealCompany[] = [...CAREER_CHAPTERS]
  .reverse()
  .filter((c) => c.products.length > 0);
