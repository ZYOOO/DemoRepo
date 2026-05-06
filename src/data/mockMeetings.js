export const mockMeetings = [
  {
    id: "mtg-product-launch",
    title: "Product launch readiness",
    date: "2026-05-04",
    transcript:
      "Summary: Launch work is mostly on track, but the help center and billing QA need tighter follow-up. Alice will publish the launch checklist by 2026-05-08. Ben to verify billing edge cases by 2026-05-10. Cara will prepare the customer announcement by 2026-05-09. Risk High: billing webhook failures could delay the launch if QA does not finish this week.",
    status: "Open"
  },
  {
    id: "mtg-enterprise-pilot",
    title: "Enterprise pilot weekly sync",
    date: "2026-05-02",
    transcript:
      "Summary: The Acme pilot is progressing, with procurement questions still unresolved. Dana will send the security questionnaire response by 2026-05-07. Eli to schedule the procurement review by 2026-05-13. Risk Medium: delayed legal review may push the pilot start date.",
    status: "In progress"
  },
  {
    id: "mtg-support-retro",
    title: "Support incident retrospective",
    date: "2026-04-30",
    transcript:
      "Summary: The incident response process worked, but escalation ownership was unclear. Fran will update the escalation runbook by 2026-05-06. Grace to close the customer follow-up loop by 2026-05-06. Risk Low: minor documentation drift could cause slower handoffs in the next incident.",
    status: "Done"
  }
];
