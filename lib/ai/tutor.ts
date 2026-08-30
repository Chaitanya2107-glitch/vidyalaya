/**
 * Topic-specific AI tutor — server-only.
 * Requires OPENAI_API_KEY in .env.local.
 */

export class TutorApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TutorApiError";
  }
}

export interface TutorMessage {
  role: "student" | "assistant";
  content: string;
}

function getApiKey(): string {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new TutorApiError("OPENAI_API_KEY is not configured.");
  }
  return key;
}

export async function generateTutorReply(
  topicTitle: string,
  topicContent: string,
  history: TutorMessage[],
  studentMessage: string
): Promise<string> {
  const apiKey = getApiKey();
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const systemPrompt = `You are an AI learning tutor for Tech Crystals. You are helping a student understand the topic "${topicTitle}".

Rules:
- Only discuss content related to this topic.
- Ask guiding questions to check understanding.
- Do not give away full answers immediately — help the student think.
- Keep responses concise (2-4 short paragraphs max).
- If the student goes off-topic, gently redirect them.

Topic material:
${topicContent.slice(0, 12000)}`;

  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history.map((m) => ({
      role: m.role === "student" ? ("user" as const) : ("assistant" as const),
      content: m.content,
    })),
    { role: "user" as const, content: studentMessage },
  ];

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 600,
    }),
    cache: "no-store",
  });

  const data = (await response.json().catch(() => ({}))) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new TutorApiError(
      data.error?.message ?? `OpenAI request failed (${response.status})`
    );
  }

  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new TutorApiError("AI tutor returned an empty response.");
  }

  return reply;
}

export interface MasteryAssessment {
  mastery_pct: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  concepts: Array<{ name: string; score: number }>;
}

export async function assessUnderstanding(
  topicTitle: string,
  topicContent: string,
  conversation: TutorMessage[]
): Promise<MasteryAssessment> {
  const apiKey = getApiKey();
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const transcript = conversation
    .map((m) => `${m.role === "student" ? "Student" : "Tutor"}: ${m.content}`)
    .join("\n\n");

  const prompt = `Analyze this tutoring session for topic "${topicTitle}".

Topic material:
${topicContent.slice(0, 8000)}

Conversation:
${transcript.slice(0, 12000)}

Return ONLY valid JSON with this shape:
{
  "mastery_pct": <0-100 integer>,
  "strengths": [<strings>],
  "weaknesses": [<strings>],
  "recommendations": [<strings>],
  "concepts": [{"name": <string>, "score": <0-100 integer>}]
}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
      response_format: { type: "json_object" },
    }),
    cache: "no-store",
  });

  const data = (await response.json().catch(() => ({}))) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new TutorApiError(
      data.error?.message ?? `OpenAI assessment failed (${response.status})`
    );
  }

  const raw = data.choices?.[0]?.message?.content;
  if (!raw) {
    throw new TutorApiError("AI assessment returned no data.");
  }

  const parsed = JSON.parse(raw) as MasteryAssessment;
  return {
    mastery_pct: Math.min(100, Math.max(0, Math.round(parsed.mastery_pct ?? 0))),
    strengths: parsed.strengths ?? [],
    weaknesses: parsed.weaknesses ?? [],
    recommendations: parsed.recommendations ?? [],
    concepts: (parsed.concepts ?? []).map((c) => ({
      name: c.name,
      score: Math.min(100, Math.max(0, Math.round(c.score ?? 0))),
    })),
  };
}
