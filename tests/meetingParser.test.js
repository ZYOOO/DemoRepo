import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { filterActions } from "../src/lib/filters.js";
import { parseMeetingText } from "../src/lib/meetingParser.js";
import { getActionStats, sortRisksBySeverity } from "../src/lib/stats.js";

describe("meeting parsing", () => {
  it("extracts summary, action owner, due date, and risk", () => {
    const brief = parseMeetingText(
      "Summary: The payments release is on track but QA has one blocker. Alice will finish payment QA by 2026-05-12. Ben to update the rollout dashboard by 2026-05-13. Risk High: payment webhook failures may block release."
    );

    assert.equal(brief.summary, "The payments release is on track but QA has one blocker.");
    assert.equal(brief.actions.length, 2);
    assert.equal(brief.actions[0].owner, "Alice");
    assert.equal(brief.actions[0].dueDate, "2026-05-12");
    assert.equal(brief.actions[0].title, "Finish payment QA");
    assert.equal(brief.risks[0].level, "High");
  });

  it("returns a useful error when no structured content is present", () => {
    assert.throws(
      () =>
        parseMeetingText(
          "We discussed team morale, celebrated progress, and agreed to keep communicating regularly."
        ),
      /No action items or risks/
    );
  });
});

describe("action statistics", () => {
  it("counts totals, status buckets, and high-risk items", () => {
    const actions = [
      { status: "Open", riskLevel: "High" },
      { status: "In progress", riskLevel: "Medium" },
      { status: "Done", riskLevel: "Low" },
      { status: "Open", riskLevel: "High" }
    ];

    assert.deepEqual(getActionStats(actions), {
      total: 4,
      open: 2,
      inProgress: 1,
      done: 1,
      highRisk: 2
    });
  });
});

describe("risk sorting", () => {
  it("sorts high risks before medium and low risks", () => {
    const sorted = sortRisksBySeverity([
      { level: "Low", title: "Docs drift" },
      { level: "High", title: "Release blocker" },
      { level: "Medium", title: "Legal delay" }
    ]);

    assert.deepEqual(
      sorted.map((risk) => risk.level),
      ["High", "Medium", "Low"]
    );
  });
});

describe("filtering", () => {
  it("filters actions by owner, status, and risk level together", () => {
    const actions = [
      { owner: "Alice", status: "Open", riskLevel: "High" },
      { owner: "Alice", status: "Done", riskLevel: "Low" },
      { owner: "Ben", status: "Open", riskLevel: "High" }
    ];

    assert.deepEqual(filterActions(actions, { owner: "Alice", status: "Open", risk: "High" }), [
      actions[0]
    ]);
  });
});
