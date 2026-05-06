export default function ActionPlaybook() {
  const playbooks = [
    {
      title: 'Renewal Rescue',
      icon: '🚨',
      description: 'For accounts at risk of non-renewal',
      steps: [
        'Pull recent usage data and support ticket history',
        'Schedule 30-min check-in with key stakeholder',
        'Identify top 2-3 pain points and create resolution plan',
        'Share plan and timeline with customer within 24hrs',
        'Follow up weekly until renewal date',
      ],
      color: 'border-red-200 bg-red-50',
    },
    {
      title: 'Expansion Motion',
      icon: '📈',
      description: 'For accounts with high expansion potential',
      steps: [
        'Identify use cases they are not currently using',
        'Prepare case studies from similar customers',
        'Schedule discovery call to understand growth plans',
        'Share custom proposal for additional seats/features',
        'Follow up with stakeholders to align on next steps',
      ],
      color: 'border-green-200 bg-green-50',
    },
    {
      title: 'Onboarding Recovery',
      icon: '🚀',
      description: 'For new accounts with slow adoption',
      steps: [
        'Review onboarding progress and completed tasks',
        'Schedule dedicated onboarding refresh session',
        'Assign dedicated success rep for 2 weeks',
        'Set 3 clear short-term success milestones',
        'Check in bi-weekly to track progress against milestones',
      ],
      color: 'border-blue-200 bg-blue-50',
    },
  ];

  return (
    <div className="mb-8">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Action Playbooks</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {playbooks.map((playbook, index) => (
          <div
            key={index}
            className={`rounded-lg border p-5 ${playbook.color} shadow-sm`}
          >
            <div className="flex items-center mb-3">
              <span className="text-2xl mr-3">{playbook.icon}</span>
              <h3 className="text-lg font-semibold text-gray-900">{playbook.title}</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">{playbook.description}</p>
            <ul className="space-y-2">
              {playbook.steps.map((step, stepIndex) => (
                <li key={stepIndex} className="flex items-start text-sm text-gray-700">
                  <span className="text-gray-500 mr-2 font-medium">{stepIndex + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}