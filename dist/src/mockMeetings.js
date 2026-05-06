export const mockMeetings = [
  {
    id: "meet-product-sync",
    title: "Product launch readiness sync",
    date: "2026-05-04",
    text: `Meeting: Product launch readiness sync
Summary: The team confirmed the beta launch remains on track, but analytics QA and onboarding copy need follow-up before preview.
Action: Mia Chen to finish onboarding copy by 2026-05-08. Status: In progress. Risk: Medium. Source: Mia will update the empty-state copy and onboarding checklist before Friday.
Action: Omar Patel to validate analytics events by 2026-05-09. Status: Open. Risk: High. Source: Analytics events still miss activation and invite tracking, which could block launch reporting.
Blocker: Segment QA is blocked by missing production sample events. Owner: Omar Patel. Risk: High. Due: 2026-05-09.
Action: Lena Ortiz to schedule customer preview calls by 2026-05-10. Status: Done. Risk: Low. Source: Lena confirmed three design partners for next week's preview.`
  },
  {
    id: "meet-sales-handoff",
    title: "Sales handoff review",
    date: "2026-05-02",
    text: `Meeting: Sales handoff review
Summary: Sales and success agreed to tighten handoff notes and publish a shared qualification checklist.
Action: Ravi Singh to draft the qualification checklist by 2026-05-07. Status: Open. Risk: Medium. Source: Ravi owns the first checklist draft for review with success.
Action: Julia Park to update CRM handoff fields by 2026-05-11. Status: In progress. Risk: Medium. Source: Julia will add required fields for champion, timeline, and success criteria.
Blocker: Some enterprise opportunities do not have a named post-sale owner. Owner: Julia Park. Risk: Medium. Due: 2026-05-11.`
  },
  {
    id: "meet-security-review",
    title: "Security review follow-up",
    date: "2026-05-01",
    text: `Meeting: Security review follow-up
Summary: The review found no critical release blockers, but data retention messaging and audit evidence need cleanup.
Action: Noah Kim to collect SOC2 evidence links by 2026-05-12. Status: Open. Risk: Low. Source: Noah will centralize SOC2 screenshots and policy links for procurement.
Action: Aisha Morgan to clarify data retention wording by 2026-05-08. Status: In progress. Risk: High. Source: Legal asked for clearer retention wording before enterprise procurement review.
Blocker: Retention copy needs legal approval before being reused in security questionnaires. Owner: Aisha Morgan. Risk: High. Due: 2026-05-08.`
  }
];
