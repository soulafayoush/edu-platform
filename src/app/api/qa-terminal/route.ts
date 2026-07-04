import { NextRequest, NextResponse } from "next/server";

/* ==================================================================
   POST /api/qa-terminal
   ──────────────────────
   Accepts a student question and returns an AI-generated answer.
   Falls back to heuristic mock responses when no API key is set.
   ================================================================== */

interface QARequest {
  question: string;
  studentName?: string;
}

interface QAResponse {
  answer: string;
  confidence: number;
  sources: string[];
}

/* ── Mock answer generator (keyword heuristic) ── */

function generateMockAnswer(question: string): QAResponse {
  const q = question.toLowerCase();

  const knowledge: Record<string, { answer: string; confidence: number; sources: string[] }> = {
    photosynthesis: {
      answer: `Photosynthesis is the process by which green plants convert light energy into chemical energy. It occurs primarily in chloroplasts and involves two stages: the light-dependent reactions (producing ATP and NADPH) and the Calvin cycle (fixing CO2 into glucose). The overall equation is: 6CO2 + 6H2O + light energy → C6H12O6 + 6O2. This process is fundamental to life on Earth as it forms the base of nearly all food chains.`,
      confidence: 96,
      sources: ["Biology Textbook Ch.8", "National Geographic Education"],
    },
    newton: {
      answer: `Newton's Three Laws of Motion are: (1) An object at rest stays at rest unless acted upon by an external force (Law of Inertia). (2) Force equals mass times acceleration (F=ma). (3) For every action, there is an equal and opposite reaction. These laws, published in 1687 in the Principia Mathematica, form the foundation of classical mechanics and explain everything from falling apples to rocket propulsion.`,
      confidence: 93,
      sources: ["Physics Fundamentals", "Khan Academy"],
    },
    water: {
      answer: `The Water Cycle (Hydrological Cycle) describes the continuous movement of water on Earth. Key stages include: Evaporation (water becomes vapor from heat), Condensation (vapor cools into clouds), Precipitation (water falls as rain/snow), and Collection/Runoff (water flows back to bodies of water). Solar energy drives this cycle, and plants contribute through transpiration. About 97% of Earth's water is in oceans.`,
      confidence: 91,
      sources: ["Earth Science Reference", "NASA Earth Observatory"],
    },
    algebra: {
      answer: `Algebraic expressions are mathematical phrases containing variables, numbers, and operations. Key concepts include: Terms (parts separated by + or -), Coefficients (numbers before variables), Like Terms (same variable part, e.g. 3x and 5x). The distributive property a(b+c) = ab + ac is essential for simplification. Always follow PEMDAS (Parentheses, Exponents, Multiplication/Division, Addition/Subtraction) when evaluating expressions.`,
      confidence: 89,
      sources: ["Algebra Essentials", "Math is Fun"],
    },
    world: {
      answer: `World War II (1939-1945) was the deadliest conflict in history, involving over 30 countries. Key events include: Germany's invasion of Poland (Sept 1939), the Battle of Britain (1940), Operation Barbarossa invasion of the USSR (1941), Pearl Harbor bringing the US into the war (Dec 1941), D-Day Normandy landings (June 1944), and the atomic bombings of Hiroshima and Nagasaki (Aug 1945). The war resulted in an estimated 70-85 million fatalities and led to the creation of the United Nations.`,
      confidence: 94,
      sources: ["History Channel", "Britannica WWII"],
    },
  };

  // Find best matching topic
  for (const [key, data] of Object.entries(knowledge)) {
    if (q.includes(key)) return data;
  }

  // Generic educational response
  return {
    answer: `That's a great question! In educational contexts, it's important to break down complex topics into manageable parts. I'd recommend starting with the fundamental concepts, then building up to more advanced ideas. For the most thorough understanding, try explaining the concept to someone else — this is known as the Feynman Technique and is one of the most effective learning strategies. Would you like me to dive deeper into any specific aspect of this topic?`,
    confidence: 72,
    sources: ["General Knowledge Base"],
  };
}

/* ── Live AI answer (OpenAI/DeepSeek) ── */

async function generateLiveAnswer(question: string): Promise<QAResponse> {
  const { default: OpenAI } = await import("openai");
  const apiKey = process.env.DEEPSEEK_API_KEY ?? process.env.OPENAI_API_KEY!;

  const client = new OpenAI({
    apiKey,
    baseURL: process.env.DEEPSEEK_API_KEY ? "https://api.deepseek.com" : undefined,
  });

  const response = await client.chat.completions.create({
    model: process.env.DEEPSEEK_API_KEY ? "deepseek-chat" : "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are an AI teaching assistant for an educational platform. Answer student questions clearly and concisely. 
Respond with ONLY a JSON object: { "answer": "your answer here", "confidence": 85, "sources": ["source1", "source2"] }
Confidence is 0-100 representing your certainty. Include 1-3 relevant educational sources.`,
      },
      { role: "user", content: question },
    ],
    temperature: 0.4,
    max_tokens: 1000,
  });

  const raw = response.choices[0]?.message?.content?.trim() ?? "";
  try {
    const parsed = JSON.parse(raw.replace(/^```(?:json)?\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim());
    return parsed as QAResponse;
  } catch {
    return {
      answer: raw || "I was unable to generate a structured response. Please try again.",
      confidence: 50,
      sources: [],
    };
  }
}

/* ==================================================================
   POST handler
   ================================================================== */

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { question, studentName } = (body || {}) as QARequest;

  if (!question || typeof question !== "string" || question.trim().length < 3) {
    return NextResponse.json(
      { success: false, error: "Question must be at least 3 characters." },
      { status: 400 }
    );
  }

  const hasAI = !!process.env.OPENAI_API_KEY || !!process.env.DEEPSEEK_API_KEY;

  try {
    const result = hasAI
      ? await generateLiveAnswer(question.trim())
      : generateMockAnswer(question.trim());

    return NextResponse.json({
      success: true,
      data: result,
      meta: { mode: hasAI ? "live" : "mock" },
    });
  } catch (err) {
    // Fallback to mock on any error
    console.error("[qa-terminal] Live failed, using mock:", err);
    const mock = generateMockAnswer(question.trim());
    return NextResponse.json({
      success: true,
      data: mock,
      meta: { mode: "fallback" },
    });
  }
}

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Method not allowed. Use POST." },
    { status: 405 }
  );
}