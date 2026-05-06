const STATUS_VALUES = ["Open", "In progress", "Done"];
const RISK_VALUES = ["Low", "Medium", "High"];
const RISK_WEIGHT = { High: 3, Medium: 2, Low: 1 };

const DEFAULT_NEXT_STEP =
  "Confirm the owner has accepted the task, then post a dated update in the team channel.";

export function normalizeStatus(value = "") {
  const match = STATUS_VALUES.find((status) => status.toLowerCase() === value.trim().toLowerCase());
  return match || "Open";
}

export function normalizeRisk(value = "") {
  const match = RISK_VALUES.find((risk) => risk.toLowerCase() === value.trim().toLowerCase());
  return match || "Medium";
}

export function parseMeetingText(text, fallback = {}) {
  const cleaned = String(text || "").trim();

  if (!cleaned) {
    throw new Error("Paste meeting notes before generating a summary.");
  }

  if (cleaned.length < 24) {
    throw new Error("Meeting notes are too short to extract useful follow-ups.");
  }

  const lines = cleaned
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const title = extractField(cleaned, "Meeting") || fallback.title || "Generated meeting brief";
  const summary =
    extractField(cleaned, "Summary") ||
    buildSummary(lines);

  const actions = extractActionItems(lines, title);
  const risks = extractRisks(lines, actions);

  if (actions.length === 0 && risks.length === 0) {
    throw new Error("No action items or risks were found. Add lines that start with Action or Blocker.");
  }

  return {
    id: fallback.id || createId(title),
    title,
    date: fallback.date || new Date().toISOString().slice(0, 10),
    summary,
    actions,
    risks
  };
}

export function buildMeetings(rawMeetings) {
  return rawMeetings.map((meeting) => parseMeetingText(meeting.text, meeting));
}

export function getAllActions(meetings) {
  return meetings.flatMap((meeting) =>
    meeting.actions.map((action) => ({
      ...action,
      meetingId: meeting.id,
      meetingTitle: meeting.title,
      meetingDate: meeting.date,
      meetingSummary: meeting.summary
    }))
  );
}

export function getAllRisks(meetings) {
  const actionRisks = getAllActions(meetings)
    .filter((action) => action.riskLevel !== "Low")
    .map((action) => ({
      id: `${action.id}-risk`,
      title: action.title,
      owner: action.owner,
      dueDate: action.dueDate,
      riskLevel: action.riskLevel,
      description: action.riskDescription,
      source: action.source,
      meetingTitle: action.meetingTitle
    }));

  const explicitRisks = meetings.flatMap((meeting) =>
    meeting.risks.map((risk) => ({
      ...risk,
      meetingTitle: meeting.title
    }))
  );

  return sortRisksBySeverity([...actionRisks, ...explicitRisks]);
}

export function getActionStats(actions) {
  return actions.reduce(
    (stats, action) => {
      stats.total += 1;
      stats.byStatus[action.status] = (stats.byStatus[action.status] || 0) + 1;
      stats.byRisk[action.riskLevel] = (stats.byRisk[action.riskLevel] || 0) + 1;
      stats.byOwner[action.owner] = (stats.byOwner[action.owner] || 0) + 1;
      if (action.status !== "Done") stats.open += 1;
      if (action.riskLevel === "High") stats.highRisk += 1;
      return stats;
    },
    {
      total: 0,
      open: 0,
      highRisk: 0,
      byStatus: {},
      byRisk: {},
      byOwner: {}
    }
  );
}

export function sortRisksBySeverity(risks) {
  return [...risks].sort((a, b) => {
    const severity = (RISK_WEIGHT[b.riskLevel] || 0) - (RISK_WEIGHT[a.riskLevel] || 0);
    if (severity !== 0) return severity;
    return String(a.dueDate || "").localeCompare(String(b.dueDate || ""));
  });
}

export function filterActions(actions, filters) {
  return actions.filter((action) => {
    const ownerMatch = filters.owner === "All" || action.owner === filters.owner;
    const statusMatch = filters.status === "All" || action.status === filters.status;
    const riskMatch = filters.risk === "All" || action.riskLevel === filters.risk;
    return ownerMatch && statusMatch && riskMatch;
  });
}

export function getOwners(actions) {
  return [...new Set(actions.map((action) => action.owner))].sort((a, b) => a.localeCompare(b));
}

export function getOwnerView(actions) {
  return getOwners(actions).map((owner) => {
    const ownerActions = actions.filter((action) => action.owner === owner);
    return {
      owner,
      total: ownerActions.length,
      open: ownerActions.filter((action) => action.status !== "Done").length,
      highRisk: ownerActions.filter((action) => action.riskLevel === "High").length,
      nextDueDate: ownerActions
        .filter((action) => action.status !== "Done")
        .map((action) => action.dueDate)
        .sort()[0] || "No open work"
    };
  });
}

function extractActionItems(lines, title) {
  return lines
    .filter((line) => /^action\s*:/i.test(line))
    .map((line, index) => {
      const body = line.replace(/^action\s*:\s*/i, "");
      const owner = matchFirst(body, [/^(.+?)\s+to\s+/i, /owner\s*:\s*([^.;]+)/i]) || "Unassigned";
      const task =
        matchFirst(body, [/to\s+(.+?)\s+by\s+\d{4}-\d{2}-\d{2}/i, /to\s+(.+?)(?:\.|$)/i]) ||
        body.split(".")[0] ||
        "Follow up on meeting action";
      const dueDate = matchFirst(body, [/by\s+(\d{4}-\d{2}-\d{2})/i, /due\s*:\s*(\d{4}-\d{2}-\d{2})/i]) || "TBD";
      const status = normalizeStatus(matchFirst(body, [/status\s*:\s*([^.;]+)/i]));
      const riskLevel = normalizeRisk(matchFirst(body, [/risk\s*:\s*(low|medium|high)/i]));
      const source = matchFirst(body, [/source\s*:\s*(.+)$/i]) || line;

      return {
        id: `${createId(title)}-action-${index + 1}`,
        title: sentenceCase(task),
        owner: owner.trim(),
        dueDate,
        status,
        riskLevel,
        source,
        recommendedNextStep: buildNextStep(owner, dueDate, riskLevel),
        riskDescription: buildRiskDescription(riskLevel, source)
      };
    });
}

function extractRisks(lines) {
  return lines
    .filter((line) => /^(blocker|risk)\s*:/i.test(line))
    .map((line, index) => {
      const body = line.replace(/^(blocker|risk)\s*:\s*/i, "");
      const owner = matchFirst(body, [/owner\s*:\s*([^.;]+)/i]) || "Unassigned";
      const dueDate = matchFirst(body, [/due\s*:\s*(\d{4}-\d{2}-\d{2})/i]) || "TBD";
      const riskLevel = normalizeRisk(matchFirst(body, [/risk\s*:\s*(low|medium|high)/i]));

      return {
        id: `risk-${index + 1}-${createId(body)}`,
        title: sentenceCase(body.split(".")[0]),
        owner: owner.trim(),
        dueDate,
        riskLevel,
        description: stripTrailingFields(body),
        source: line
      };
    });
}

function buildSummary(lines) {
  const firstContentLine = lines.find((line) => !/^(meeting|action|blocker|risk)\s*:/i.test(line));
  return firstContentLine || "Meeting notes were converted into owner-based follow-ups and risk items.";
}

function extractField(text, field) {
  const match = text.match(new RegExp(`^${field}\\s*:\\s*(.+)$`, "im"));
  return match?.[1]?.trim();
}

function matchFirst(text, patterns) {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return "";
}

function buildNextStep(owner, dueDate, riskLevel) {
  if (owner === "Unassigned") return "Assign a directly responsible owner before the next status update.";
  if (riskLevel === "High") return `${owner} should post a mitigation plan before ${dueDate}.`;
  if (dueDate !== "TBD") return `${owner} should confirm progress and next checkpoint before ${dueDate}.`;
  return DEFAULT_NEXT_STEP;
}

function buildRiskDescription(riskLevel, source) {
  if (riskLevel === "High") return `High-risk follow-up because the meeting notes flagged a possible blocker: ${source}`;
  if (riskLevel === "Medium") return `Medium risk until the owner confirms scope, timing, and dependencies: ${source}`;
  return `Low risk based on the current meeting context: ${source}`;
}

function stripTrailingFields(text) {
  return text.replace(/\s*Owner\s*:.+$/i, "").replace(/\s*Risk\s*:.+$/i, "").replace(/\s*Due\s*:.+$/i, "").trim();
}

function sentenceCase(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : trimmed;
}

function createId(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "meeting";
}
