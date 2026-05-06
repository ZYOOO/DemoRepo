const riskWeight = {
  High: 3,
  Medium: 2,
  Low: 1
};

export function flattenActions(meetings) {
  return meetings.flatMap((meeting) =>
    meeting.actions.map((action) => ({
      ...action,
      meetingId: meeting.id,
      meetingTitle: meeting.title,
      meetingDate: meeting.date,
      summary: meeting.summary
    }))
  );
}

export function flattenRisks(meetings) {
  return meetings.flatMap((meeting) =>
    meeting.risks.map((risk) => ({
      ...risk,
      meetingId: meeting.id,
      meetingTitle: meeting.title,
      meetingDate: meeting.date
    }))
  );
}

export function getActionStats(actions) {
  return {
    total: actions.length,
    open: actions.filter((action) => action.status === "Open").length,
    inProgress: actions.filter((action) => action.status === "In progress").length,
    done: actions.filter((action) => action.status === "Done").length,
    highRisk: actions.filter((action) => action.riskLevel === "High").length
  };
}

export function sortRisksBySeverity(risks) {
  return [...risks].sort((a, b) => {
    const severityDelta = riskWeight[b.level] - riskWeight[a.level];
    return severityDelta || a.title.localeCompare(b.title);
  });
}

export function groupActionsByOwner(actions) {
  return actions.reduce((owners, action) => {
    const current = owners.get(action.owner) || {
      owner: action.owner,
      total: 0,
      open: 0,
      done: 0,
      highRisk: 0,
      nextDueDate: action.dueDate
    };

    current.total += 1;
    current.open += action.status === "Done" ? 0 : 1;
    current.done += action.status === "Done" ? 1 : 0;
    current.highRisk += action.riskLevel === "High" ? 1 : 0;
    current.nextDueDate = pickSoonestDate(current.nextDueDate, action.dueDate);
    owners.set(action.owner, current);
    return owners;
  }, new Map());
}

function pickSoonestDate(left, right) {
  if (left === "Unscheduled") return right;
  if (right === "Unscheduled") return left;
  return left < right ? left : right;
}
