export default function ActionPlaybook() {
  const playbooks = [
    {
      title: 'Renewal Rescue',
      icon: '!',
      description: 'For accounts at risk of non-renewal',
      steps: [
        'Pull recent usage data and support ticket history',
        'Schedule 30-min check-in with key stakeholder',
        'Identify top 2-3 pain points and create resolution plan',
        'Share plan and timeline with customer within 24hrs',
        'Follow up weekly until renewal date',
      ],
      tone: 'risk',
    },
    {
      title: 'Expansion Motion',
      icon: '+',
      description: 'For accounts with high expansion potential',
      steps: [
        'Identify use cases they are not currently using',
        'Prepare case studies from similar customers',
        'Schedule discovery call to understand growth plans',
        'Share custom proposal for additional seats/features',
        'Follow up with stakeholders to align on next steps',
      ],
      tone: 'growth',
    },
    {
      title: 'Onboarding Recovery',
      icon: 'R',
      description: 'For new accounts with slow adoption',
      steps: [
        'Review onboarding progress and completed tasks',
        'Schedule dedicated onboarding refresh session',
        'Assign dedicated success rep for 2 weeks',
        'Set 3 clear short-term success milestones',
        'Check in bi-weekly to track progress against milestones',
      ],
      tone: 'onboarding',
    },
  ];

  return (
    <section className="playbook-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Operating Motions</p>
          <h2>Action Playbooks</h2>
        </div>
      </div>
      <div className="playbook-grid">
        {playbooks.map((playbook, index) => (
          <div
            key={index}
            className={`playbook-card playbook-card--${playbook.tone}`}
          >
            <div className="playbook-title">
              <span aria-hidden="true">{playbook.icon}</span>
              <h3>{playbook.title}</h3>
            </div>
            <p>{playbook.description}</p>
            <ol>
              {playbook.steps.map((step, stepIndex) => (
                <li key={stepIndex}>{step}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
