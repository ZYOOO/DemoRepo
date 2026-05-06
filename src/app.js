import { mockMeetings } from "./mockMeetings.js";
import {
  buildMeetings,
  filterActions,
  getActionStats,
  getAllActions,
  getAllRisks,
  getOwnerView,
  getOwners,
  parseMeetingText
} from "./meetingLogic.js";

const demoInput = `Meeting: Customer escalation review
Summary: Support needs clearer ownership for the overdue import issue and customer messaging.
Action: Eva Zhao to publish a customer update by 2026-05-13. Status: Open. Risk: High. Source: The customer expects a written recovery plan before the end of the week.
Action: Ben Carter to validate the import retry job by 2026-05-14. Status: In progress. Risk: Medium. Source: The retry job fixed staging data but still needs production validation.
Blocker: Import logs are incomplete for two failed accounts. Owner: Ben Carter. Risk: High. Due: 2026-05-14.`;

const state = {
  meetings: buildMeetings(mockMeetings),
  filters: { owner: "All", status: "All", risk: "All" },
  selectedActionId: null,
  inputText: "",
  loading: false,
  error: ""
};

const app = document.querySelector("#app");

function render() {
  const allActions = getAllActions(state.meetings);
  const filteredActions = filterActions(allActions, state.filters);
  const selectedAction =
    allActions.find((action) => action.id === state.selectedActionId) || filteredActions[0] || allActions[0] || null;
  const risks = getAllRisks(state.meetings).filter((risk) => state.filters.risk === "All" || risk.riskLevel === state.filters.risk);
  const owners = getOwners(allActions);
  const stats = getActionStats(allActions);

  app.innerHTML = `
    <header class="topbar">
      <div>
        <p class="eyebrow">AI meeting operations</p>
        <h1>MeetingBrief</h1>
      </div>
      <nav aria-label="Primary navigation">
        <a href="#summary">Summary</a>
        <a href="#actions">Actions</a>
        <a href="#owners">Owners</a>
      </nav>
    </header>

    <main>
      <section class="workspace-hero" id="summary">
        <div class="hero-copy">
          <p class="eyebrow">This week</p>
          <h2>${escapeHtml(buildWeeklyHeadline(stats))}</h2>
          <p>${escapeHtml(state.meetings[0]?.summary || "No meeting summaries yet.")}</p>
        </div>
        <div class="metrics-grid" aria-label="Weekly action statistics">
          ${metricCard("Total actions", stats.total)}
          ${metricCard("Open follow-ups", stats.open)}
          ${metricCard("High risk", stats.highRisk)}
        </div>
      </section>

      <section class="input-section" aria-labelledby="input-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Meeting input</p>
            <h2 id="input-title">Generate structured follow-ups</h2>
          </div>
          <button class="secondary-button" data-use-demo type="button">Use demo notes</button>
        </div>
        <textarea id="meeting-input" placeholder="Paste meeting notes with Action and Blocker lines...">${escapeHtml(state.inputText)}</textarea>
        <div class="input-actions">
          <button class="primary-button" data-generate type="button">${state.loading ? "Generating..." : "Generate summary"}</button>
          <p class="${state.error ? "error-text" : "helper-text"}" role="${state.error ? "alert" : "status"}">
            ${escapeHtml(state.error || "Tip: lines starting with Action or Blocker produce the best structure.")}
          </p>
        </div>
      </section>

      <section class="filters" aria-label="Action item filters">
        ${selectControl("owner-filter", "Owner", ["All", ...owners], state.filters.owner)}
        ${selectControl("status-filter", "Status", ["All", "Open", "In progress", "Done"], state.filters.status)}
        ${selectControl("risk-filter", "Risk", ["All", "Low", "Medium", "High"], state.filters.risk)}
      </section>

      <section class="content-grid">
        <div class="panel" id="actions">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Action items</p>
              <h2>Needs follow-up</h2>
            </div>
            <span class="count">${filteredActions.length}</span>
          </div>
          <div class="action-list">
            ${filteredActions.length ? filteredActions.map((action) => actionCard(action, selectedAction?.id)).join("") : emptyState("No action items match these filters.", "Adjust filters or generate a new meeting brief.")}
          </div>
        </div>

        <aside class="panel detail-panel" aria-live="polite">
          ${selectedAction ? detailPanel(selectedAction) : emptyState("No action selected.", "Select an action item to inspect the source note and next step.")}
        </aside>
      </section>

      <section class="lower-grid">
        <div class="panel">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Risks / blockers</p>
              <h2>Sorted by severity</h2>
            </div>
          </div>
          <div class="risk-list">
            ${risks.length ? risks.map(riskCard).join("") : emptyState("No risks for this view.", "Risk items appear here after parsing meeting notes.")}
          </div>
        </div>

        <div class="panel" id="owners">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Owner view</p>
              <h2>Follow-up load</h2>
            </div>
          </div>
          <div class="owner-grid">
            ${getOwnerView(allActions).map(ownerCard).join("")}
          </div>
        </div>
      </section>
    </main>
  `;

  bindEvents();
}

function bindEvents() {
  document.querySelector("[data-generate]").addEventListener("click", handleGenerate);
  document.querySelector("[data-use-demo]").addEventListener("click", () => {
    const textarea = document.querySelector("#meeting-input");
    state.inputText = demoInput;
    textarea.value = state.inputText;
  });

  document.querySelector("#meeting-input").addEventListener("input", (event) => {
    state.inputText = event.target.value;
  });

  document.querySelector("#owner-filter").addEventListener("change", (event) => {
    state.filters.owner = event.target.value;
    render();
  });
  document.querySelector("#status-filter").addEventListener("change", (event) => {
    state.filters.status = event.target.value;
    render();
  });
  document.querySelector("#risk-filter").addEventListener("change", (event) => {
    state.filters.risk = event.target.value;
    render();
  });

  document.querySelectorAll("[data-action-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedActionId = button.dataset.actionId;
      render();
    });
  });
}

function handleGenerate() {
  const textarea = document.querySelector("#meeting-input");
  state.inputText = textarea.value;
  state.error = "";
  state.loading = true;
  render();

  window.setTimeout(() => {
    try {
      const generated = parseMeetingText(state.inputText, {
        id: `generated-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10)
      });
      state.meetings = [generated, ...state.meetings];
      state.selectedActionId = generated.actions[0]?.id || null;
      state.filters = { owner: "All", status: "All", risk: "All" };
    } catch (error) {
      state.error = error.message;
    } finally {
      state.loading = false;
      render();
    }
  }, 450);
}

function metricCard(label, value) {
  return `<div class="metric"><span>${escapeHtml(label)}</span><strong>${value}</strong></div>`;
}

function selectControl(id, label, options, value) {
  return `
    <label for="${id}">
      <span>${label}</span>
      <select id="${id}">
        ${options.map((option) => `<option value="${escapeHtml(option)}" ${option === value ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}
      </select>
    </label>
  `;
}

function actionCard(action, selectedId) {
  return `
    <button class="action-card ${action.id === selectedId ? "is-selected" : ""}" data-action-id="${escapeHtml(action.id)}" type="button">
      <span class="row">
        <strong>${escapeHtml(action.title)}</strong>
        <span class="risk ${action.riskLevel.toLowerCase()}">${escapeHtml(action.riskLevel)}</span>
      </span>
      <span class="meta">${escapeHtml(action.owner)} · ${escapeHtml(action.dueDate)} · ${escapeHtml(action.status)}</span>
      <span class="source">${escapeHtml(action.meetingTitle)}</span>
    </button>
  `;
}

function detailPanel(action) {
  return `
    <p class="eyebrow">Action detail</p>
    <h2>${escapeHtml(action.title)}</h2>
    <dl class="detail-list">
      <div><dt>Owner</dt><dd>${escapeHtml(action.owner)}</dd></div>
      <div><dt>Due date</dt><dd>${escapeHtml(action.dueDate)}</dd></div>
      <div><dt>Status</dt><dd>${escapeHtml(action.status)}</dd></div>
      <div><dt>Risk</dt><dd><span class="risk ${action.riskLevel.toLowerCase()}">${escapeHtml(action.riskLevel)}</span></dd></div>
    </dl>
    <h3>Original meeting fragment</h3>
    <p class="quote">${escapeHtml(action.source)}</p>
    <h3>Recommended next step</h3>
    <p>${escapeHtml(action.recommendedNextStep)}</p>
    <h3>Risk explanation</h3>
    <p>${escapeHtml(action.riskDescription)}</p>
  `;
}

function riskCard(risk) {
  return `
    <article class="risk-card">
      <div class="row">
        <strong>${escapeHtml(risk.title)}</strong>
        <span class="risk ${risk.riskLevel.toLowerCase()}">${escapeHtml(risk.riskLevel)}</span>
      </div>
      <p>${escapeHtml(risk.description)}</p>
      <span class="meta">${escapeHtml(risk.owner)} · ${escapeHtml(risk.dueDate)} · ${escapeHtml(risk.meetingTitle)}</span>
    </article>
  `;
}

function ownerCard(owner) {
  return `
    <article class="owner-card">
      <strong>${escapeHtml(owner.owner)}</strong>
      <span>${owner.open} open / ${owner.total} total</span>
      <span>${owner.highRisk} high risk</span>
      <span>Next due: ${escapeHtml(owner.nextDueDate)}</span>
    </article>
  `;
}

function emptyState(title, body) {
  return `<div class="empty-state"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(body)}</p></div>`;
}

function buildWeeklyHeadline(stats) {
  if (!stats.total) return "No meeting work has been generated yet.";
  return `${stats.total} tracked actions across ${Object.keys(stats.byOwner).length} owners`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

render();
