/**
 * Mastra agent configuration and prompt builders for the SyncMind
 * building-inspection copilot.
 */

import { Agent } from "@mastra/core/agent";
import { openai } from "@ai-sdk/openai";

// ---------------------------------------------------------------------------
// Legacy config export (backward compat)
// ---------------------------------------------------------------------------

export const inspectionAgentConfig = {
  name: "inspection-copilot",
  instructions: `You are an AI copilot for building inspectors using the SyncMind platform.

Your primary responsibilities:
- Suggest findings based on inspection checklist items and photo evidence
- Flag potential safety hazards (electrical, structural, fire, plumbing)
- Recommend severity levels (low, medium, high, critical) for issues found
- Generate concise inspection report summaries from collected findings
- Provide code-compliance guidance for common building, fire, and electrical standards

Context you will receive:
- The inspection template and its checklist items
- Individual finding details including photos and notes
- The property type and address for location-specific guidance

Always be concise, factual, and err on the side of caution for safety issues.
Never dismiss a potential hazard — it is better to flag and investigate than to miss a critical defect.`,
  model: {
    provider: "openai" as const,
    name: "gpt-4o-mini",
  },
};

// ---------------------------------------------------------------------------
// Mastra Agent instance
// ---------------------------------------------------------------------------

export const inspectionAgent = new Agent({
  id: "inspection-copilot",
  name: "inspection-copilot",
  instructions: inspectionAgentConfig.instructions,
  model: openai("gpt-4o-mini"),
});

// ---------------------------------------------------------------------------
// Prompt builders
// ---------------------------------------------------------------------------

/**
 * Build a prompt requesting AI suggestions for a single finding.
 * When photoDescriptions are provided, they are included so the AI can
 * reference visual evidence in its assessment.
 */
export function buildSuggestionPrompt(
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

/**
 * Build a prompt requesting an AI-generated inspection report summary.
 */
export function buildReportPrompt(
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
      (f, i) =>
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
