export const ALL_FILTER = "All";

export function getOwners(actions) {
  return [...new Set(actions.map((action) => action.owner))].sort((a, b) => a.localeCompare(b));
}

export function filterActions(actions, filters) {
  return actions.filter((action) => {
    const ownerMatch = filters.owner === ALL_FILTER || action.owner === filters.owner;
    const statusMatch = filters.status === ALL_FILTER || action.status === filters.status;
    const riskMatch = filters.risk === ALL_FILTER || action.riskLevel === filters.risk;
    return ownerMatch && statusMatch && riskMatch;
  });
}

export function filterRisks(risks, riskLevel = ALL_FILTER) {
  return riskLevel === ALL_FILTER ? risks : risks.filter((risk) => risk.level === riskLevel);
}
