import { mockMeetings } from "./data/mockMeetings.js";
import { ALL_FILTER, filterActions, filterRisks, getOwners } from "./lib/filters.js";
import { parseMeetings, parseMeetingText } from "./lib/meetingParser.js";
import {
  flattenActions,
  flattenRisks,
  getActionStats,
  groupActionsByOwner,
  sortRisksBySeverity
} from "./lib/stats.js";

const statusOptions = [ALL_FILTER, "Open", "In progress", "Done"];
const riskOptions = [ALL_FILTER, "Low", "Medium", "High"];

let state = {
  meetings: parseMeetings(mockMeetings),
  filters: {
    owner: ALL_FILTER,
    status: ALL_FILTER,
    risk: ALL_FILTER
  },
  selectedActionId: null,
  inputText: "",
  loading: false,
  error: ""
};

const app = document.querySelector("#app");

function render() {
  const actions = flattenActions(state.meetings);
  const risks = sortRisksBySeverity(flattenRisks(state.meetings));
  const filteredActions = filterActions(actions, state.filters);
  const filteredRisks = filterRisks(risks, state.filters.risk);
  const stats = getActionStats(actions);
  const selectedAction =
    actions.find((action) => action.id === state.selectedActionId) || filteredActions[0] || null;
  const ownerRows = [...groupActionsByOwner(actions).values()].sort((a, b) =>
    a.owner.localeCompare(b.owner)
  );
  const owners = [ALL_FILTER, ...getOwners(actions)];

  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#" aria-label="MeetingBrief dashboard">
          <span class="brand-mark">MB</span>
          <span>MeetingBrief</span>
        </a>
        <nav class="nav-links" aria-label="Primary">
          <a href="#summary">Summary</a>
          <a href="#actions">Actions</a>
          <a href="#owners">Owners</a>
        </nav>
      </header>

      <main>
        <section class="workspace-header" id="summary">
          <div>
            <p class="eyebrow">This week</p>
            <h1>Meeting follow-up workspace</h1>
            <p class="lede">Convert meeting notes into owner-ready action items, deadlines, blockers, and next steps.</p>
          </div>
          <div class="stat-grid" aria-label="Action item statistics">
            ${renderStat("Total actions", stats.total)}
            ${renderStat("Open", stats.open)}
            ${renderStat("In progress", stats.inProgress)}
            ${renderStat("High risk", stats.highRisk)}
          </div>
        </section>

        <section class="input-panel" aria-labelledby="meeting-input-title">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Meeting input</p>
              <h2 id="meeting-input-title">Generate a structured brief</h2>
            </div>
            <button class="ghost-button" data-action="load-sample" type="button">Load sample</button>
          </div>
          <textarea
            id="meeting-text"
            placeholder="Paste meeting notes with owners, due dates, decisions, risks, or blockers..."
          >${escapeHtml(state.inputText)}</textarea>
          <div class="input-actions">
            <button class="primary-button" data-action="generate" type="button" ${state.loading ? "disabled" : ""}>
              ${state.loading ? "Generating..." : "Generate summary"}
            </button>
            ${state.error ? `<p class="error-state" role="alert">${escapeHtml(state.error)}</p>` : ""}
          </div>
          ${state.loading ? `<div class="loading-state">Analyzing meeting text and extracting owner follow-ups...</div>` : ""}
        </section>

        <section class="meeting-strip" aria-label="Weekly meeting summaries">
          ${state.meetings.map(renderMeetingCard).join("")}
        </section>

        <section class="filters" aria-label="Filters">
          ${renderSelect("owner", "Owner", owners, state.filters.owner)}
          ${renderSelect("status", "Status", statusOptions, state.filters.status)}
          ${renderSelect("risk", "Risk", riskOptions, state.filters.risk)}
        </section>

        <section class="work-grid">
          <div class="panel" id="actions">
            <div class="section-heading">
              <div>
                <p class="eyebrow">Follow-up</p>
                <h2>Action items</h2>
              </div>
              <span class="count-pill">${filteredActions.length} shown</span>
            </div>
            <div class="action-list">
              ${
                filteredActions.length
                  ? filteredActions.map((action) => renderActionItem(action, selectedAction)).join("")
                  : renderEmptyState("No action items match the current filters.")
              }
            </div>
          </div>

          <aside class="panel detail-panel" aria-label="Action item details">
            ${
              selectedAction
                ? renderDetailPanel(selectedAction)
                : renderEmptyState("Select an action item to inspect source context and next steps.")
            }
          </aside>
        </section>

        <section class="two-column">
          <div class="panel">
            <div class="section-heading">
              <div>
                <p class="eyebrow">Blockers</p>
                <h2>Risks</h2>
              </div>
            </div>
            <div class="risk-list">
              ${
                filteredRisks.length
                  ? filteredRisks.map(renderRiskItem).join("")
                  : renderEmptyState("No risks match the current filter.")
              }
            </div>
          </div>

          <div class="panel" id="owners">
            <div class="section-heading">
              <div>
                <p class="eyebrow">Owners</p>
                <h2>Owner view</h2>
              </div>
            </div>
            <div class="owner-table">
              ${ownerRows.map(renderOwnerRow).join("") || renderEmptyState("No owners detected yet.")}
            </div>
          </div>
        </section>
      </main>
    </div>
  `;

  attachEvents();
}

function attachEvents() {
  document.querySelector("#meeting-text")?.addEventListener("input", (event) => {
    state.inputText = event.target.value;
  });

  document.querySelector('[data-action="load-sample"]')?.addEventListener("click", () => {
    state.inputText =
      "Summary: Mobile onboarding is close, but analytics and legal approval need attention. Nora will finalize onboarding copy by 2026-05-12. Omar to connect activation analytics by 2026-05-14. Priya needs to review the consent language by 2026-05-11. Risk High: legal approval is a blocker for the release candidate.";
    state.error = "";
    render();
  });

  document.querySelector('[data-action="generate"]')?.addEventListener("click", () => {
    state.inputText = document.querySelector("#meeting-text")?.value || "";
    state.loading = true;
    state.error = "";
    render();

    window.setTimeout(() => {
      try {
        const meeting = parseMeetingText(state.inputText, {
          id: `generated-${Date.now()}`,
          title: "Generated meeting brief"
        });
        state.meetings = [meeting, ...state.meetings];
        state.selectedActionId = meeting.actions[0]?.id || null;
        state.inputText = "";
      } catch (error) {
        state.error = error.message;
      } finally {
        state.loading = false;
        render();
      }
    }, 450);
  });

  document.querySelectorAll("[data-filter]").forEach((select) => {
    select.addEventListener("change", (event) => {
      state.filters[event.target.dataset.filter] = event.target.value;
      state.selectedActionId = null;
      render();
    });
  });

  document.querySelectorAll("[data-action-id]").forEach((button) => {
    button.addEventListener("click", (event) => {
      state.selectedActionId = event.currentTarget.dataset.actionId;
      render();
    });
  });
}

function renderStat(label, value) {
  return `
    <div class="stat-card">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `;
}

function renderMeetingCard(meeting) {
  return `
    <article class="meeting-card">
      <div>
        <p>${escapeHtml(meeting.date)}</p>
        <h3>${escapeHtml(meeting.title)}</h3>
      </div>
      <span>${meeting.actions.length} actions</span>
      <p>${escapeHtml(meeting.summary)}</p>
    </article>
  `;
}

function renderSelect(name, label, options, selectedValue) {
  return `
    <label>
      <span>${label}</span>
      <select data-filter="${name}">
        ${options
          .map(
            (option) =>
              `<option value="${escapeHtml(option)}" ${option === selectedValue ? "selected" : ""}>${escapeHtml(option)}</option>`
          )
          .join("")}
      </select>
    </label>
  `;
}

function renderActionItem(action, selectedAction) {
  const selected = selectedAction?.id === action.id;
  return `
    <button class="action-item ${selected ? "is-selected" : ""}" data-action-id="${escapeHtml(action.id)}" type="button">
      <span class="action-main">
        <strong>${escapeHtml(action.title)}</strong>
        <small>${escapeHtml(action.meetingTitle)} · Due ${escapeHtml(action.dueDate)}</small>
      </span>
      <span class="action-meta">
        <span>${escapeHtml(action.owner)}</span>
        <span class="status">${escapeHtml(action.status)}</span>
        <span class="risk risk-${action.riskLevel.toLowerCase()}">${escapeHtml(action.riskLevel)}</span>
      </span>
    </button>
  `;
}

function renderDetailPanel(action) {
  return `
    <div class="detail-content">
      <p class="eyebrow">Action detail</p>
      <h2>${escapeHtml(action.title)}</h2>
      <dl class="detail-grid">
        <div><dt>Owner</dt><dd>${escapeHtml(action.owner)}</dd></div>
        <div><dt>Due date</dt><dd>${escapeHtml(action.dueDate)}</dd></div>
        <div><dt>Status</dt><dd>${escapeHtml(action.status)}</dd></div>
        <div><dt>Risk</dt><dd>${escapeHtml(action.riskLevel)}</dd></div>
      </dl>
      <h3>Original meeting snippet</h3>
      <p class="quote">${escapeHtml(action.sourceSnippet)}</p>
      <h3>Recommended next step</h3>
      <p>${escapeHtml(action.recommendedNextStep)}</p>
      <h3>Risk note</h3>
      <p>${escapeHtml(action.riskDescription)}</p>
    </div>
  `;
}

function renderRiskItem(risk) {
  return `
    <article class="risk-item">
      <div>
        <span class="risk risk-${risk.level.toLowerCase()}">${escapeHtml(risk.level)}</span>
        <strong>${escapeHtml(risk.title)}</strong>
      </div>
      <p>${escapeHtml(risk.meetingTitle)}</p>
    </article>
  `;
}

function renderOwnerRow(owner) {
  return `
    <div class="owner-row">
      <strong>${escapeHtml(owner.owner)}</strong>
      <span>${owner.total} items</span>
      <span>${owner.open} active</span>
      <span>${owner.highRisk} high risk</span>
      <span>${escapeHtml(owner.nextDueDate)}</span>
    </div>
  `;
}

function renderEmptyState(message) {
  return `<div class="empty-state">${escapeHtml(message)}</div>`;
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
