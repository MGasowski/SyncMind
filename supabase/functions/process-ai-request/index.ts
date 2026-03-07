// Supabase Edge Function: process-ai-request
// Processes pending AI requests from the ai_requests queue table.
// Invoked via HTTP POST -- accepts { request_id } or processes all pending.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ---------------------------------------------------------------------------
// Inline prompt builders (cannot import workspace packages in Deno runtime)
// ---------------------------------------------------------------------------

function buildSuggestionPrompt(
  itemLabel: string,
  itemDescription: string,
  itemCategory: string,
  currentStatus: string,
  currentSeverity: string | null,
  notes: string | null,
  photoDescriptions: string[],
): string {
  const photoPart =
    photoDescriptions.length > 0
      ? `\n\nPhotos attached to this finding show: ${photoDescriptions.join("; ")}`
      : "";

  return `Analyze the following building inspection finding and provide suggestions.

Checklist Item: ${itemLabel}
Description: ${itemDescription}
Category: ${itemCategory}
Current Status: ${currentStatus}
Current Severity: ${currentSeverity ?? "not set"}
Inspector Notes: ${notes ?? "none"}${photoPart}

Respond with a JSON object only (no markdown fences):
{
  "suggested_status": "pass" | "fail" | "needs_attention" | "na",
  "suggested_severity": "low" | "medium" | "high" | "critical" | null,
  "suggested_notes": "string with concise observation and recommendation",
  "explanation": "string explaining why you made these suggestions"
}`;
}

function buildReportPrompt(
  propertyAddress: string,
  propertyType: string,
  templateName: string,
  findings: Array<{
    item_label: string;
    status: string;
    severity: string | null;
    notes: string | null;
  }>,
): string {
  const findingsText = findings
    .map(
      (f: { item_label: string; status: string; severity: string | null; notes: string | null }, i: number) =>
        `${i + 1}. ${f.item_label} - Status: ${f.status}, Severity: ${f.severity ?? "n/a"}, Notes: ${f.notes ?? "none"}`,
    )
    .join("\n");

  return `Generate an inspection report summary for the following inspection.

Property Address: ${propertyAddress}
Property Type: ${propertyType}
Template: ${templateName}
Findings:
${findingsText}

Respond with a JSON object only (no markdown fences):
{
  "executive_summary": "string with 2-3 paragraph overview of inspection results",
  "findings_table": [
    { "item": "string", "status": "string", "severity": "string", "notes": "string" }
  ],
  "recommendations": ["string array of action items ranked by priority"]
}`;
}

// ---------------------------------------------------------------------------
// OpenAI call helper
// ---------------------------------------------------------------------------

interface OpenAIMessage {
  role: string;
  content: string | Array<{ type: string; text?: string; image_url?: { url: string; detail: string } }>;
}

async function callOpenAI(messages: OpenAIMessage[]): Promise<string> {
  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) throw new Error("OPENAI_API_KEY not set");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.3,
      max_tokens: 1024,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API error (${res.status}): ${err}`);
  }

  const data = await res.json();
  return data.choices[0]?.message?.content ?? "";
}

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `You are an AI copilot for building inspectors using the SyncMind platform.

Your primary responsibilities:
- Suggest findings based on inspection checklist items and photo evidence
- Flag potential safety hazards (electrical, structural, fire, plumbing)
- Recommend severity levels (low, medium, high, critical) for issues found
- Generate concise inspection report summaries from collected findings
- Provide code-compliance guidance for common building, fire, and electrical standards

Always be concise, factual, and err on the side of caution for safety issues.
Never dismiss a potential hazard — it is better to flag and investigate than to miss a critical defect.`;

// ---------------------------------------------------------------------------
// Request processing
// ---------------------------------------------------------------------------

interface AiRequest {
  id: string;
  inspection_id: string;
  finding_id: string | null;
  request_type: string;
  input_data: string | null;
}

async function processRequest(
  supabase: ReturnType<typeof createClient>,
  request: AiRequest,
) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;

  // Mark as processing
  await supabase
    .from("ai_requests")
    .update({ status: "processing", updated_at: new Date().toISOString() })
    .eq("id", request.id);

  try {
    const inputData = request.input_data ? JSON.parse(request.input_data) : {};
    let result: string;

    if (request.request_type === "suggestion") {
      result = await processSuggestion(supabase, request, inputData, supabaseUrl);
    } else if (request.request_type === "report") {
      result = await processReport(inputData);
    } else {
      throw new Error(`Unknown request_type: ${request.request_type}`);
    }

    // If report type, insert into reports table
    if (request.request_type === "report") {
      await supabase
        .from("reports")
        .insert({
          inspection_id: request.inspection_id,
          content: result,
          ai_generated: true,
        });
    }

    // Mark as completed
    await supabase
      .from("ai_requests")
      .update({
        status: "completed",
        result,
        updated_at: new Date().toISOString(),
      })
      .eq("id", request.id);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    await supabase
      .from("ai_requests")
      .update({
        status: "failed",
        error: errorMessage,
        updated_at: new Date().toISOString(),
      })
      .eq("id", request.id);
  }
}

async function processSuggestion(
  supabase: ReturnType<typeof createClient>,
  request: AiRequest,
  inputData: Record<string, unknown>,
  supabaseUrl: string,
): Promise<string> {
  // Query photos for the finding if finding_id is present
  const photoUrls: string[] = [];
  const photoDescriptions: string[] = [];

  if (request.finding_id) {
    const { data: photos } = await supabase
      .from("photos")
      .select("storage_path, caption")
      .eq("finding_id", request.finding_id);

    if (photos && photos.length > 0) {
      for (const photo of photos) {
        const url = `${supabaseUrl}/storage/v1/object/public/photos/${photo.storage_path}`;
        photoUrls.push(url);
        if (photo.caption) {
          photoDescriptions.push(photo.caption);
        }
      }
    }
  }

  const prompt = buildSuggestionPrompt(
    (inputData.item_label as string) ?? "",
    (inputData.item_description as string) ?? "",
    (inputData.item_category as string) ?? "",
    (inputData.current_status as string) ?? "",
    (inputData.current_severity as string) ?? null,
    (inputData.notes as string) ?? null,
    photoDescriptions,
  );

  // Build messages -- include photo URLs as image content blocks for vision
  const messages: OpenAIMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
  ];

  if (photoUrls.length > 0) {
    // Vision request: text + image_url content blocks
    messages.push({
      role: "user",
      content: [
        { type: "text", text: prompt },
        ...photoUrls.map((url) => ({
          type: "image_url" as const,
          image_url: { url, detail: "low" },
        })),
      ],
    });
  } else {
    // Text-only request
    messages.push({ role: "user", content: prompt });
  }

  return await callOpenAI(messages);
}

async function processReport(
  inputData: Record<string, unknown>,
): Promise<string> {
  const prompt = buildReportPrompt(
    (inputData.property_address as string) ?? "",
    (inputData.property_type as string) ?? "",
    (inputData.template_name as string) ?? "",
    (inputData.findings as Array<{
      item_label: string;
      status: string;
      severity: string | null;
      notes: string | null;
    }>) ?? [],
  );

  const messages: OpenAIMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ];

  return await callOpenAI(messages);
}

// ---------------------------------------------------------------------------
// HTTP handler
// ---------------------------------------------------------------------------

serve(async (req: Request) => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !supabaseKey) {
      return new Response(
        JSON.stringify({ error: "Missing Supabase environment variables" }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse optional request_id from body
    let requestId: string | null = null;
    if (req.method === "POST") {
      try {
        const body = await req.json();
        requestId = body?.request_id ?? null;
      } catch {
        // No body or invalid JSON -- process all pending
      }
    }

    // Fetch pending requests
    let query = supabase
      .from("ai_requests")
      .select("id, inspection_id, finding_id, request_type, input_data")
      .eq("status", "pending")
      .limit(5);

    if (requestId) {
      query = query.eq("id", requestId);
    }

    const { data: requests, error } = await query;

    if (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { "Content-Type": "application/json" } },
      );
    }

    if (!requests || requests.length === 0) {
      return new Response(
        JSON.stringify({ message: "No pending requests" }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }

    // Process each request
    const results: Array<{ id: string; status: string }> = [];
    for (const request of requests) {
      await processRequest(supabase, request as AiRequest);
      results.push({ id: request.id, status: "processed" });
    }

    return new Response(
      JSON.stringify({ processed: results.length, results }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
