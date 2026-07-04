/* ==================================================================
   Mock Data Store
   ────────────────
   Provides pre-saved sample content for every AI/media service when
   API keys are missing. This lets the app run as a fully functional
   demo on Vercel with ZERO paid API keys.

   All image URLs use picsum.photos (free, reliable, no key needed).
   The video URL points to a public-domain sample MP4.
   Text content is realistic educational JSON matching the AI schema.
   ================================================================== */

import type { AIContent } from "@/server/validations/generate-text.validation";

/* ==================================================================
   DEMO POSTS — realistic data for the dashboard table
   ================================================================== */

export interface MockPost {
  id: string;
  lessonTopic: string;
  generatedText: string | null;
  generatedImageUrl: string | null;
  generatedVideoUrl: string | null;
  status: "PENDING" | "APPROVED" | "SCHEDULED" | "PUBLISHED";
  scheduledTime: string | null;
  createdAt: string;
  authorId: string;
  author: { name: string; email: string; role: "ADMIN" | "TEACHER" };
}

export let MOCK_POSTS: MockPost[] = [];
/* MOCK_POSTS is initialized at the bottom of this file (after MOCK_AI_CONTENT) */

/* ==================================================================
   MOCK AI CONTENT — educational text matching the AI output schema
   ================================================================== */

export const MOCK_AI_CONTENT: Record<string, AIContent> = {
  photosynthesis: {
    paragraphs: [
      "Photosynthesis is the fundamental process by which green plants, algae, and certain bacteria convert light energy into chemical energy stored in glucose. This process takes place primarily in the chloroplasts, specialized organelles found in plant cells, and is the biological foundation of nearly all life on Earth.",
      "The process can be summarized by the chemical equation: carbon dioxide plus water, in the presence of light energy, produces glucose and oxygen. Light energy is absorbed by chlorophyll, the green pigment that gives leaves their distinctive color, and is used to drive a series of chemical reactions.",
      "Photosynthesis occurs in two main stages. The light-dependent reactions take place in the thylakoid membranes, where water molecules are split, oxygen is released as a byproduct, and energy carriers ATP and NADPH are produced. These carriers then fuel the second stage.",
      "The light-independent reactions, also known as the Calvin cycle, occur in the stroma of the chloroplast. Here, carbon dioxide is fixed into organic molecules through a series of enzyme-mediated steps, ultimately producing the sugar glucose that plants use for growth and energy storage.",
      "Understanding photosynthesis is essential because it explains how energy from the sun enters the food chain. Plants are primary producers, and the glucose they create supports not only their own metabolism but also the animals and organisms that consume them.",
    ],
    code_blocks: [
      {
        language: "text",
        title: "Photosynthesis Equation",
        code: "6CO2 + 6H2O + light energy -> C6H12O6 + 6O2",
      },
    ],
    quiz: [
      {
        question: "Where does photosynthesis primarily take place in a plant cell?",
        options: ["Mitochondria", "Chloroplasts", "Nucleus", "Ribosomes"],
        correct_index: 1,
      },
      {
        question: "What is the byproduct released during the light-dependent reactions?",
        options: ["Carbon dioxide", "Glucose", "Oxygen", "Water"],
        correct_index: 2,
      },
      {
        question: "Which pigment absorbs light energy for photosynthesis?",
        options: ["Carotene", "Xanthophyll", "Chlorophyll", "Anthocyanin"],
        correct_index: 2,
      },
    ],
  },

  newtonLaws: {
    paragraphs: [
      "Sir Isaac Newton formulated three fundamental laws of motion in 1687 that form the cornerstone of classical mechanics. These laws describe the relationship between a body and the forces acting upon it, and they remain essential to understanding how objects move in our everyday world.",
      "Newton's First Law, the law of inertia, states that an object at rest stays at rest, and an object in motion stays in motion with the same speed and in the same direction, unless acted upon by an unbalanced external force. This explains why a book on a table stays put, and why a hockey puck sliding on ice eventually slows down due to friction.",
      "The Second Law establishes that force equals mass times acceleration (F = ma). This means the acceleration of an object depends on the mass of the object and the amount of force applied. A heavier object requires more force to accelerate at the same rate as a lighter one.",
      "Newton's Third Law states that for every action, there is an equal and opposite reaction. When you push against a wall, the wall pushes back with equal force. This principle is what makes rocket propulsion possible: the rocket expels gas downward, and the reaction force propels it upward.",
    ],
    code_blocks: [],
    quiz: [
      {
        question: "What does Newton's Second Law state?",
        options: [
          "Energy cannot be created or destroyed",
          "Force equals mass times acceleration",
          "Every action has an equal and opposite reaction",
          "An object at rest stays at rest",
        ],
        correct_index: 1,
      },
      {
        question: "Which law explains rocket propulsion?",
        options: ["First Law", "Second Law", "Third Law", "Law of Gravity"],
        correct_index: 2,
      },
    ],
  },

  waterCycle: {
    paragraphs: [
      "The water cycle, also known as the hydrological cycle, is the continuous movement of water on, above, and below the surface of the Earth. It is a driven system powered by solar energy and gravity that redistributes water across the planet in various states: liquid, solid, and gas.",
      "Evaporation is the primary process where the sun heats liquid water in oceans, lakes, and rivers, converting it into water vapor that rises into the atmosphere. Plants also contribute through transpiration, releasing water vapor from their leaves in a combined process called evapotranspiration.",
      "As water vapor rises, it cools and condenses into tiny water droplets or ice crystals, forming clouds. This condensation process is crucial because it creates the visible cloud formations we see and sets the stage for precipitation.",
      "When clouds become heavy with water droplets, precipitation occurs in the form of rain, snow, sleet, or hail. This water then flows over the ground as surface runoff, seeps into the soil as infiltration, or collects in bodies of water, completing the cycle and beginning it anew.",
    ],
    code_blocks: [],
    quiz: [
      {
        question: "What drives the water cycle?",
        options: ["Wind energy", "Solar energy and gravity", "Tidal forces", "Volcanic activity"],
        correct_index: 1,
      },
      {
        question: "What is evaporation combined with transpiration called?",
        options: ["Condensation", "Precipitation", "Evapotranspiration", "Sublimation"],
        correct_index: 2,
      },
    ],
  },

  ww2: {
    paragraphs: [
      "World War II (1939-1945) was the most widespread and deadliest conflict in human history, involving over 30 countries and resulting in an estimated 70-85 million fatalities. It fundamentally reshaped the global political order and led to the creation of the United Nations.",
      "The war in Europe began on September 1, 1939, when Nazi Germany invaded Poland. Britain and France declared war on Germany two days later. Germany's blitzkrieg (lightning war) tactics quickly overran much of Western Europe, and by June 1940, France had fallen.",
      "A pivotal turning point came in 1941: Germany invaded the Soviet Union in June (Operation Barbarossa), and Japan attacked Pearl Harbor in December, bringing the United States into the war. These miscalculations ultimately led to the Axis powers fighting a two-front war they could not win.",
      "The war ended in Europe in May 1945 with Germany's unconditional surrender, and in the Pacific in August 1945 following the atomic bombings of Hiroshima and Nagasaki. The aftermath led to the Cold War, decolonization movements across Asia and Africa, and the establishment of international institutions designed to prevent future global conflicts.",
    ],
    code_blocks: [],
    quiz: [
      {
        question: "When did World War II officially begin in Europe?",
        options: [
          "September 1, 1939",
          "June 6, 1944",
          "December 7, 1941",
          "March 15, 1938",
        ],
        correct_index: 0,
      },
      {
        question: "What was the codename for Germany's invasion of the Soviet Union?",
        options: ["Operation Overlord", "Operation Barbarossa", "Operation Market Garden", "Operation Torch"],
        correct_index: 1,
      },
    ],
  },

  algebra: {
    paragraphs: [
      "Algebraic expressions are mathematical phrases that can contain numbers, variables, and operations such as addition, subtraction, multiplication, and division. Unlike equations, expressions do not have an equals sign: they represent a value or a relationship between quantities.",
      "The building blocks of algebraic expressions are terms, coefficients, variables, and constants. A term is a single number or variable, or a product of numbers and variables. For example, in the expression 3x squared + 5x - 7, there are three terms: 3x squared, 5x, and -7.",
      "Like terms are terms that have the same variables raised to the same powers. Simplifying expressions often involves combining like terms. For instance, 4x + 3y - 2x + y simplifies to 2x + 4y by combining the x-terms and y-terms separately.",
      "The distributive property is a fundamental tool for working with expressions. It states that a(b + c) = ab + ac. This property is essential for expanding expressions, factoring, and solving equations. Mastering it early provides a strong foundation for all subsequent algebra topics.",
    ],
    code_blocks: [
      {
        language: "text",
        title: "Simplifying an Expression",
        code: "3(x + 4) - 2x = 3x + 12 - 2x = x + 12",
      },
    ],
    quiz: [
      {
        question: "How many terms are in the expression 4a squared - 3b + 7?",
        options: ["One", "Two", "Three", "Four"],
        correct_index: 2,
      },
      {
        question: "What is the result of 2(3x + 1) - x?",
        options: ["5x + 1", "5x + 2", "6x + 2 - x", "7x + 2"],
        correct_index: 1,
      },
    ],
  },
};

/* ==================================================================
   MOCK IMAGES — free placeholder images via picsum.photos
   Seed-based: same topic always returns the same image.
   No API key required.
   ================================================================== */

export const MOCK_IMAGES: Record<string, string> = {
  photosynthesis: "https://picsum.photos/seed/photosynthesis-edu/1200/630",
  newtonLaws:    "https://picsum.photos/seed/newton-laws-edu/1200/630",
  waterCycle:    "https://picsum.photos/seed/water-cycle-edu/1200/630",
  ww2:           "https://picsum.photos/seed/world-war-two-edu/1200/630",
  algebra:       "https://picsum.photos/seed/algebra-expressions-edu/1200/630",
};

/** Generate a deterministic picsum URL for any arbitrary topic */
export function getMockImageUrl(topic: string, width = 1200, height = 630): string {
  const seed = topic.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `https://picsum.photos/seed/${seed}/${width}/${height}`;
}

/* ==================================================================
   MOCK VIDEO — public domain sample MP4
   ================================================================== */

export const MOCK_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

/* ==================================================================
   MOCK STATS — for the dashboard summary cards
   ================================================================== */

export const MOCK_STATS = {
  totalPosts: 248,
  pendingApproval: 37,
  scheduled: 89,
  published: 122,
};

/* ==================================================================
   MOCK DEMO USER
   ================================================================== */

export const MOCK_USER = {
  id: "demo_user_admin",
  name: "Demo Admin",
  email: "demo@eduplatform.com",
  role: "ADMIN" as const,
  isActive: true,
  createdAt: "2026-06-01T00:00:00Z",
};

/* ==================================================================
   Helper: pick a random mock AI content by topic proximity
   Used when generating text in demo mode.
   ================================================================== */

export function getMockContentForTopic(topic: string): AIContent {
  const lower = topic.toLowerCase();

  // Direct match by key
  for (const [key, content] of Object.entries(MOCK_AI_CONTENT)) {
    if (lower.includes(key)) return content;
  }

  // Keyword heuristic fallback
  if (lower.includes("photo") || lower.includes("plant") || lower.includes("cell"))
    return MOCK_AI_CONTENT.photosynthesis;
  if (lower.includes("newton") || lower.includes("motion") || lower.includes("force"))
    return MOCK_AI_CONTENT.newtonLaws;
  if (lower.includes("water") || lower.includes("cycle") || lower.includes("rain"))
    return MOCK_AI_CONTENT.waterCycle;
  if (lower.includes("war") || lower.includes("history") || lower.includes("battle"))
    return MOCK_AI_CONTENT.ww2;
  if (lower.includes("algebra") || lower.includes("math") || lower.includes("equation"))
    return MOCK_AI_CONTENT.algebra;

  // Default: photosynthesis (most generic educational content)
  return MOCK_AI_CONTENT.photosynthesis;
}

/* ==================================================================
   Initialize MOCK_POSTS now that MOCK_AI_CONTENT is available
   ================================================================== */

MOCK_POSTS = [
  {
    id: "demo_post_001", lessonTopic: "Introduction to Photosynthesis",
    generatedText: JSON.stringify(MOCK_AI_CONTENT.photosynthesis),
    generatedImageUrl: "https://picsum.photos/seed/photosynthesis-edu/1200/630",
    generatedVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    status: "PUBLISHED", scheduledTime: null, createdAt: "2026-06-28T09:00:00Z",
    authorId: "demo_user_admin", author: { name: "Dr. Sarah", email: "sarah@eduplatform.com", role: "ADMIN" },
  },
  {
    id: "demo_post_002", lessonTopic: "Newton's Laws of Motion",
    generatedText: JSON.stringify(MOCK_AI_CONTENT.newtonLaws),
    generatedImageUrl: "https://picsum.photos/seed/newton-laws-edu/1200/630",
    generatedVideoUrl: null,
    status: "APPROVED", scheduledTime: null, createdAt: "2026-06-30T14:00:00Z",
    authorId: "demo_user_teacher", author: { name: "Prof. Ali", email: "ali@eduplatform.com", role: "TEACHER" },
  },
  {
    id: "demo_post_003", lessonTopic: "The Water Cycle Explained",
    generatedText: JSON.stringify(MOCK_AI_CONTENT.waterCycle),
    generatedImageUrl: null, generatedVideoUrl: null,
    status: "PENDING", scheduledTime: null, createdAt: "2026-07-02T11:45:00Z",
    authorId: "demo_user_admin", author: { name: "Dr. Sarah", email: "sarah@eduplatform.com", role: "ADMIN" },
  },
  {
    id: "demo_post_004", lessonTopic: "World War II Key Events",
    generatedText: JSON.stringify(MOCK_AI_CONTENT.ww2),
    generatedImageUrl: "https://picsum.photos/seed/world-war-two-edu/1200/630",
    generatedVideoUrl: null,
    status: "PENDING", scheduledTime: null, createdAt: "2026-07-03T07:15:00Z",
    authorId: "demo_user_teacher", author: { name: "Prof. Ali", email: "ali@eduplatform.com", role: "TEACHER" },
  },
  {
    id: "demo_post_005", lessonTopic: "Basics of Algebraic Expressions",
    generatedText: JSON.stringify(MOCK_AI_CONTENT.algebra),
    generatedImageUrl: "https://picsum.photos/seed/algebra-expressions-edu/1200/630",
    generatedVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    status: "SCHEDULED", scheduledTime: "2026-07-10T09:00:00Z", createdAt: "2026-07-01T16:20:00Z",
    authorId: "demo_user_teacher", author: { name: "Ms. Layla", email: "layla@eduplatform.com", role: "TEACHER" },
  },
  {
    id: "demo_post_006", lessonTopic: "Human Digestive System",
    generatedText: null, generatedImageUrl: null, generatedVideoUrl: null,
    status: "PENDING", scheduledTime: null, createdAt: "2026-07-03T09:00:00Z",
    authorId: "demo_user_admin", author: { name: "Dr. Sarah", email: "sarah@eduplatform.com", role: "ADMIN" },
  },
];