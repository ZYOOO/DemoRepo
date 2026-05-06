import assert from "node:assert/strict";
import {
  buildMeetings,
  filterActions,
  getActionStats,
  getAllActions,
  getAllRisks,
  sortRisksBySeverity,
  parseMeetingText
} from "../src/meetingLogic.js";
import { mockMeetings } from "../src/mockMeetings.js";

const sampleText = `Meeting: Platform review
Summary: Platform needs a database migration plan before signup growth work begins.
Action: Dana Lee to write migration plan by 2026-05-20. Status: Open. Risk: High. Source: Migration ownership was the main unresolved launch dependency.
Action: Kai West to update rollout checklist by 2026-05-18. Status: Done. Risk: Low. Source: Checklist changes are minor and already scoped.
Blocker: Database capacity estimate is missing. Owner: Dana Lee. Risk: High. Due: 2026-05-20.`;

function test(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    throw error;
  }
}

test("meeting text parser extracts summary, actions, owners, due dates, and risks", () => {
  const meeting = parseMeetingText(sampleText, { id: "platform-review", date: "2026-05-06" });

  assert.equal(meeting.title, "Platform review");
  assert.equal(meeting.summary, "Platform needs a database migration plan before signup growth work begins.");
  assert.equal(meeting.actions.length, 2);
  assert.equal(meeting.actions[0].owner, "Dana Lee");
  assert.equal(meeting.actions[0].dueDate, "2026-05-20");
  assert.equal(meeting.actions[0].status, "Open");
  assert.equal(meeting.actions[0].riskLevel, "High");
  assert.equal(meeting.risks.length, 1);
});

test("action statistics count totals by status, risk, and owner", () => {
  const actions = getAllActions(buildMeetings(mockMeetings));
  const stats = getActionStats(actions);

  assert.equal(stats.total, 7);
  assert.equal(stats.open, 6);
  assert.equal(stats.byStatus.Open, 3);
  assert.equal(stats.byStatus["In progress"], 3);
  assert.equal(stats.byStatus.Done, 1);
  assert.equal(stats.byRisk.High, 2);
  assert.equal(stats.byOwner["Omar Patel"], 1);
});

test("risks sort by severity before due date", () => {
  const sorted = sortRisksBySeverity([
    { title: "medium", riskLevel: "Medium", dueDate: "2026-05-01" },
    { title: "high later", riskLevel: "High", dueDate: "2026-05-10" },
    { title: "high earlier", riskLevel: "High", dueDate: "2026-05-03" },
    { title: "low", riskLevel: "Low", dueDate: "2026-05-02" }
  ]);

  assert.deepEqual(sorted.map((risk) => risk.title), ["high earlier", "high later", "medium", "low"]);
});

test("filter logic supports owner, status, and risk filters together", () => {
  const actions = getAllActions(buildMeetings(mockMeetings));
  const filtered = filterActions(actions, {
    owner: "Aisha Morgan",
    status: "In progress",
    risk: "High"
  });

  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].title, "Clarify data retention wording");
});

test("risk aggregation includes explicit blockers and high-risk action items", () => {
  const risks = getAllRisks(buildMeetings(mockMeetings));

  assert.ok(risks.length >= 5);
  assert.equal(risks[0].riskLevel, "High");
  assert.ok(risks.some((risk) => risk.title.includes("Retention copy")));
});

test("parser reports useful errors for unusable input", () => {
  assert.throws(() => parseMeetingText("too short"), /too short/i);
  assert.throws(() => parseMeetingText("Meeting: No follow ups\nSummary: Talked about launch."), /No action items or risks/i);
});
