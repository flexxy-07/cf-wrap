const inYear = seconds => new Date(seconds * 1000).getFullYear() === 2026
const day = date => Date.UTC(2026, date.getMonth(), date.getDate()) / 86400000
const increment = (map, key) => map.set(key, (map.get(key) || 0) + 1)
const top = map => [...map].sort((a, b) => b[1] - a[1])[0]

export function rank(rating) {
  if (rating == null) return 'Unrated'
  return [[4000,'Tourist'],[3000,'Legendary Grandmaster'],[2600,'International Grandmaster'],
    [2400,'Grandmaster'],[2300,'International Master'],[2100,'Master'],[1900,'Candidate Master'],
    [1600,'Expert'],[1400,'Specialist'],[1200,'Pupil'],[-Infinity,'Newbie']]
    .find(([limit]) => rating >= limit)[1]
}

export function summarize(handle, submissions, ratings) {
  const rows = submissions.filter(s => inYear(s.creationTimeSeconds))
    .sort((a,b) => a.creationTimeSeconds - b.creationTimeSeconds)
  if (!rows.length) throw new Error(handle + ' had no submissions in 2026. Try another handle.')
  const hours = new Map(), tags = new Map(), failed = new Map(), solved = new Map()
  let previous, gap = 0, tle = 0, hardest
  for (const {creationTimeSeconds, problem, verdict} of rows) {
    const date = new Date(creationTimeSeconds * 1000)
    increment(hours, date.getHours())
    if (previous != null) gap = Math.max(gap, day(date) - previous - 1)
    previous = day(date)
    const key = [problem.contestId ?? problem.problemsetName, problem.index, problem.name].join('/')
    const name = problem.name
    if (verdict === 'OK') {
      if (solved.has(key)) continue
      solved.set(key, name)
      for (const tag of problem.tags || []) if (!tag.startsWith('*')) increment(tags, tag)
      if (problem.rating > (hardest?.rating ?? 0)) hardest = problem
    } else if (verdict && !['TESTING','SKIPPED'].includes(verdict)) {
      if (verdict === 'TIME_LIMIT_EXCEEDED') tle++
      const count = (failed.get(key)?.count || 0) + 1
      failed.set(key, {name, count})
    }
  }
  const [id, villain] = [...failed].sort((a,b) => b[1].count - a[1].count)[0] || []
  const contests = ratings.filter(c => inYear(c.ratingUpdateTimeSeconds))
    .sort((a,b) => a.ratingUpdateTimeSeconds - b.ratingUpdateTimeSeconds)
  const rating = contests.at(-1)?.newRating
  const change = contests.length ? rating - contests[0].oldRating : 0
  const drop = contests.map(c => ({name:c.contestName, delta:c.newRating - c.oldRating}))
    .filter(c => c.delta < 0).sort((a,b) => a.delta - b.delta)[0]
  return {handle, total:rows.length, solved:solved.size, tle, hardest, gap, peak:top(hours),
    tag:top(tags), villain:villain && {...villain, beat:solved.has(id)}, drop,
    rating, rank:rank(rating), change, contests:contests.length}
}

export function compare(a,b) {
  return a.solved - b.solved || (a.hardest?.rating ?? 0) - (b.hardest?.rating ?? 0) || a.change - b.change
}
