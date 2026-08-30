/**
 * Gamma AI API client — server-only.
 * Docs: https://developers.gamma.app/
 */

const GAMMA_API_BASE = "https://public-api.gamma.app/v1.0";

export class GammaApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = "GammaApiError";
  }
}

function getApiKey(): string {
  const key = process.env.GAMMA_API_KEY?.trim();
  if (!key) {
    throw new GammaApiError("GAMMA_API_KEY is not configured.");
  }
  return key;
}

export interface CreateGenerationParams {
  inputText: string;
  title: string;
  textMode?: "condense" | "generate" | "preserve";
  numCards?: number;
}

export interface GenerationResult {
  generationId: string;
  status: string;
  gammaUrl: string | null;
  gammaId: string | null;
  exportUrl: string | null;
  errorMessage: string | null;
}

type GammaCreateResponse = {
  generationId: string;
};

type GammaPollResponse = {
  generationId?: string;
  status?: string;
  gammaUrl?: string;
  gammaId?: string;
  exportUrl?: string;
  error?: string;
  message?: string;
};

async function gammaFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${GAMMA_API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": getApiKey(),
      ...options.headers,
    },
    cache: "no-store",
  });

  const body = (await response.json().catch(() => ({}))) as
    | T
    | { message?: string; error?: string };

  if (!response.ok) {
    const message =
      (body as { message?: string }).message ??
      (body as { error?: string }).error ??
      `Gamma API request failed (${response.status})`;
    throw new GammaApiError(message, response.status);
  }

  return body as T;
}

export async function createGeneration(
  params: CreateGenerationParams
): Promise<{ generationId: string }> {
  const data = await gammaFetch<GammaCreateResponse>("/generations", {
    method: "POST",
    body: JSON.stringify({
      inputText: params.inputText,
      title: params.title,
      textMode: params.textMode ?? "preserve",
      format: "presentation",
      numCards: params.numCards ?? 10,
      textOptions: {
        tone: "educational",
        audience: "students",
      },
      imageOptions: {
        source: "aiGenerated",
      },
    }),
  });

  if (!data.generationId) {
    throw new GammaApiError("Gamma API did not return a generation ID.");
  }

  return { generationId: data.generationId };
}

export async function getGeneration(
  generationId: string
): Promise<GenerationResult> {
  const data = await gammaFetch<GammaPollResponse>(
    `/generations/${encodeURIComponent(generationId)}`
  );

  const status = (data.status ?? "unknown").toLowerCase();
  const errorMessage =
    data.error ?? data.message ?? (status === "failed" ? "Generation failed." : null);

  return {
    generationId,
    status,
    gammaUrl: data.gammaUrl ?? null,
    gammaId: data.gammaId ?? null,
    exportUrl: data.exportUrl ?? null,
    errorMessage: errorMessage ?? null,
  };
}

export function isGenerationComplete(status: string): boolean {
  return status === "completed" || status === "complete";
}

export function isGenerationFailed(status: string): boolean {
  return status === "failed" || status === "error";
}
