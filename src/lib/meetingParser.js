const OWNER_PATTERNS = [
  /(?:^|\b)([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\s+(?:will|to|should|needs to|must)\s+(.+?)(?:\s+by\s+(\d{4}-\d{2}-\d{2}|[A-Z][a-z]+\s+\d{1,2})|$)/i,
  /(?:owner|负责人)\s*[:：]\s*([A-Za-z][A-Za-z\s]+?)(?:[,;.\n]|$).*?(?:due|截止|by)\s*[:：]?\s*(\d{4}-\d{2}-\d{2}|[A-Z][a-z]+\s+\d{1,2})?/i
];

const STATUS_VALUES = ["Open", "In progress", "Done"];
const RISK_VALUES = ["Low", "Medium", "High"];

export function parseMeetingText(text, options = {}) {
  const cleanText = text.trim();

  if (cleanText.length < 20) {
    throw new Error("Paste a longer meeting note before generating a summary.");
  }

  const fragments = splitFragments(cleanText);
  const summary = extractSummary(fragments, cleanText);
  const risks = extractRisks(fragments);
  const actions = extractActions(fragments, risks, options);

  if (actions.length === 0 && risks.length === 0) {
    throw new Error("No action items or risks were detected in the meeting note.");
  }

  return {
    id: options.id || createId(cleanText),
    title: options.title || inferTitle(summary),
    date: options.date || new Date().toISOString().slice(0, 10),
    summary,
    actions,
    risks,
    transcript: cleanText
  };
}

export function parseMeetings(meetings) {
  return meetings.map((meeting) => ({
    ...parseMeetingText(meeting.transcript, {
      date: meeting.date,
      id: meeting.id,
      status: meeting.status,
      title: meeting.title
    }),
    sourceStatus: meeting.status
  }));
}

function splitFragments(text) {
  return text
    .replace(/\r/g, "")
    .split(/(?:\n+|(?<=[.!?。；;])\s+)/)
    .map((fragment) => fragment.trim())
    .filter(Boolean);
}

function extractSummary(fragments, fallbackText) {
  const explicit = fragments.find((fragment) => /^summary\s*[:：]/i.test(fragment));
  if (explicit) {
    return explicit.replace(/^summary\s*[:：]\s*/i, "").trim();
  }

  const firstNonAction = fragments.find(
    (fragment) => !isActionFragment(fragment) && !isRiskFragment(fragment)
  );
  return (firstNonAction || fallbackText).slice(0, 220).trim();
}

function extractActions(fragments, risks, options) {
  return fragments
    .filter(isActionFragment)
    .map((fragment, index) => {
      const parsed = parseOwnerActionDueDate(fragment);
      const risk = findRelatedRisk(fragment, risks);
      const status = pickStatus(fragment, options.status, index);

      return {
        id: `${options.id || "generated"}-action-${index + 1}`,
        title: parsed.title,
        owner: parsed.owner,
        dueDate: parsed.dueDate || "Unscheduled",
        status,
        riskLevel: risk?.level || inferRiskLevel(fragment),
        sourceSnippet: fragment,
        recommendedNextStep: createNextStep(parsed.owner, parsed.title, parsed.dueDate),
        riskDescription: risk?.description || describeRisk(fragment)
      };
    });
}

function parseOwnerActionDueDate(fragment) {
  const normalized = fragment.replace(/^[-*]\s*/, "").trim();

  for (const pattern of OWNER_PATTERNS) {
    const match = normalized.match(pattern);
    if (match) {
      if (/owner|负责人/i.test(match[0])) {
        return {
          owner: normalizeOwner(match[1]),
          title: normalized.replace(/^action\s*[:：]\s*/i, ""),
          dueDate: match[2] || "Unscheduled"
        };
      }

      return {
        owner: normalizeOwner(match[1]),
        title: sentenceCase(match[2].replace(/^to\s+/i, "")),
        dueDate: match[3] || "Unscheduled"
      };
    }
  }

  return {
    owner: "Unassigned",
    title: normalized.replace(/^action\s*[:：]\s*/i, ""),
    dueDate: extractDueDate(normalized) || "Unscheduled"
  };
}

function extractRisks(fragments) {
  return fragments.filter(isRiskFragment).map((fragment, index) => {
    const level = inferRiskLevel(fragment);
    return {
      id: `risk-${index + 1}`,
      level,
      title: fragment.replace(/^risk\s*(low|medium|high)?\s*[:：-]?\s*/i, "").trim(),
      description: fragment,
      sourceSnippet: fragment
    };
  });
}

function isActionFragment(fragment) {
  return (
    /\b(action|follow[- ]?up|todo|will|needs to|should|must|owner|负责人)\b/i.test(fragment) ||
    /^[A-Z][a-z]+(?:\s[A-Z][a-z]+)?\s+to\s+/i.test(fragment)
  ) && (
    !isRiskFragment(fragment)
  );
}

function isRiskFragment(fragment) {
  if (/^summary\s*[:：]/i.test(fragment)) {
    return false;
  }

  return /\b(risk|blocker|blocked|delay|delayed|dependency|unresolved|failure|failures)\b/i.test(
    fragment
  );
}

function pickStatus(fragment, fallbackStatus = "Open", index = 0) {
  const lower = fragment.toLowerCase();
  if (lower.includes("done") || lower.includes("closed") || lower.includes("complete")) {
    return "Done";
  }
  if (lower.includes("progress") || lower.includes("working")) {
    return "In progress";
  }
  return STATUS_VALUES.includes(fallbackStatus) ? fallbackStatus : index % 3 === 1 ? "In progress" : "Open";
}

function inferRiskLevel(fragment) {
  const lower = fragment.toLowerCase();
  if (lower.includes("high") || lower.includes("blocker") || lower.includes("failure")) {
    return "High";
  }
  if (lower.includes("medium") || lower.includes("delay") || lower.includes("dependency")) {
    return "Medium";
  }
  return RISK_VALUES.includes(fragment) ? fragment : "Low";
}

function findRelatedRisk(fragment, risks) {
  const ownerOrActionWords = new Set(
    fragment
      .toLowerCase()
      .split(/\W+/)
      .filter((word) => word.length > 4)
  );

  return risks.find((risk) =>
    risk.description
      .toLowerCase()
      .split(/\W+/)
      .some((word) => ownerOrActionWords.has(word))
  );
}

function extractDueDate(fragment) {
  const match = fragment.match(/\b(?:by|due)\s+(\d{4}-\d{2}-\d{2}|[A-Z][a-z]+\s+\d{1,2})/i);
  return match?.[1];
}

function createNextStep(owner, title, dueDate) {
  const dateCopy = dueDate && dueDate !== "Unscheduled" ? ` before ${dueDate}` : " in the next sync";
  return `${owner} should confirm scope, dependencies, and the next visible update${dateCopy}: ${title}.`;
}

function describeRisk(fragment) {
  const level = inferRiskLevel(fragment).toLowerCase();
  return `This item carries ${level} delivery risk based on the meeting context. Confirm blockers and escalation path before the next review.`;
}

function inferTitle(summary) {
  return summary.split(/[.;]/)[0].slice(0, 64) || "Generated meeting brief";
}

function createId(text) {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return `brief-${hash.toString(16)}`;
}

function normalizeOwner(owner) {
  return owner.trim().replace(/\s+/g, " ");
}

function sentenceCase(value) {
  const cleanValue = value.trim().replace(/[.;]$/, "");
  return cleanValue.charAt(0).toUpperCase() + cleanValue.slice(1);
}
