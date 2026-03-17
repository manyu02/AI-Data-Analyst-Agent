import { supabase } from "@/integrations/supabase/client";

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  parsedResponse?: ParsedAIResponse | null;
  isLoading?: boolean;
}

export interface ChartDataset {
  label: string;
  data: number[];
}

export interface ChartSpec {
  type: "bar" | "line" | "pie";
  title: string;
  labels: string[];
  datasets: ChartDataset[];
}

export interface ParsedAIResponse {
  explanation: string;
  chart?: ChartSpec;
  table?: Record<string, any>[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
}

/**
 * Optional parser if the AI returns JSON text instead of structured data.
 * Currently not required but kept for compatibility.
 */
export function parseAIResponse(content: string): ParsedAIResponse | null {
  try {
    let jsonStr = content.trim();

    if (jsonStr.startsWith("```json")) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith("```")) {
      jsonStr = jsonStr.slice(3);
    }

    if (jsonStr.endsWith("```")) {
      jsonStr = jsonStr.slice(0, -3);
    }

    jsonStr = jsonStr.trim();

    const parsed = JSON.parse(jsonStr);

    if (parsed.explanation) {
      return {
        explanation: parsed.explanation,
        chart: parsed.chart || undefined,
        table: parsed.table || undefined,
      };
    }

    return null;
  } catch {
    return { explanation: content };
  }
}

/**
 * Sends user question to Supabase Edge Function
 * and returns structured AI response
 */
export async function sendChatMessage(
  messages: { role: string; content: string }[]
): Promise<ParsedAIResponse> {

  const question = messages[messages.length - 1].content;

  const { data, error } = await supabase.functions.invoke("bi-chat", {
    body: { question },
  });

  if (error) {
    if (error.message?.includes("429") || error.message?.includes("rate limit")) {
      throw new Error("Rate limit exceeded. Please wait a moment and try again.");
    }

    if (error.message?.includes("402") || error.message?.includes("payment")) {
      throw new Error("AI usage limit reached. Please add credits to continue.");
    }

    throw new Error(error.message || "Failed to get response");
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  const explanation = data?.insight ?? "";

  const chart: ChartSpec | undefined =
    data?.chart && typeof data.chart === "object" ? data.chart : undefined;

  const table: Record<string, any>[] | undefined =
    Array.isArray(data?.data) ? data.data : undefined;

  return {
    explanation,
    chart,
    table,
  };
}

/**
 * Generates title for a new chat session
 */
export function generateSessionTitle(firstMessage: string): string {
  const words = firstMessage.split(" ").slice(0, 6).join(" ");
  return words.length < firstMessage.length ? `${words}...` : words;
}

/**
 * Creates a new chat session
 */
export function createNewSession(): ChatSession {
  return {
    id: crypto.randomUUID(),
    title: "New Chat",
    messages: [],
    createdAt: new Date(),
  };
}