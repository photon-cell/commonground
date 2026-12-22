const SEVERITY_WEIGHT = {
  low: 10,
  medium: 25,
  high: 45,
  critical: 70,
};

export function calculatePriorityScore(problem) {
  const base = SEVERITY_WEIGHT[problem.severity] ?? 20;
  const voteBoost = (problem.votes_count || 0) * 5;
  return Math.min(100, base + voteBoost);
}

export function getPriorityTone(score) {
  if (score >= 70) return 'rose';
  if (score >= 45) return 'amber';
  return 'emerald';
}