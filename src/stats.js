const inYear = seconds => new Date(seconds * 1000).getFullYear() === 2026
const day = date => Date.UTC(2026, date.getMonth(), date.getDate()) / 86400000
const increment = (map, key) => map.set(key, (map.get(key) || 0) + 1)
function leaders(map) {
  const ordered = [...map].sort((a,b) => b[1] - a[1])
  return ordered.filter(([,count]) => count === ordered[0][1])
}

export function rank(rating) {
  if (rating == null) return 'Unrated'
  return [[4000,'Tourist'],[3000,'Legendary Grandmaster'],[2600,'International Grandmaster'],
    [2400,'Grandmaster'],[2300,'International Master'],[2100,'Master'],[1900,'Candidate Master'],
    [1600,'Expert'],[1400,'Specialist'],[1200,'Pupil'],[-Infinity,'Newbie']]
    .find(([limit]) => rating >= limit)[1]
}

export function summarize(handle, submissions, ratings) {
  // A new submission during pagination can shift a row onto the next page.
  const seen = new Set()
  const rows = submissions.filter(s => {
    if (!inYear(s.creationTimeSeconds) || (s.id != null && seen.has(s.id))) return false
    if (s.id != null) seen.add(s.id)
    return true
  })
    .sort((a,b) => a.creationTimeSeconds - b.creationTimeSeconds)
  if (!rows.length) throw new Error(handle + ' had no submissions in 2026. Try another handle.')
  const hours = new Map(), tags = new Map(), failed = new Map(), solved = new Map()
  let previous, gap = 0, tle = 0, streak = 0, run = 0
  const hardestSolves = []
  for (const {creationTimeSeconds, problem, verdict} of rows) {
    const date = new Date(creationTimeSeconds * 1000)
    increment(hours, date.getHours())
    const today = day(date)
    if (today !== previous) {
      if (previous != null) gap = Math.max(gap, today - previous - 1)
      run = today - previous === 1 ? run + 1 : 1
      streak = Math.max(streak, run)
      previous = today
    }
    const key = problem.contestId != null ? [problem.contestId, problem.index].join('/')
      : [problem.problemsetName, problem.index, problem.name].join('/')
    const name = problem.name
    if (verdict === 'OK') {
      if (solved.has(key)) continue
      solved.set(key, name)
      for (const tag of problem.tags || []) if (!tag.startsWith('*')) increment(tags, tag)
      if (problem.rating && problem.rating >= (hardestSolves[0]?.rating ?? 0)) {
        if (problem.rating !== hardestSolves[0]?.rating) hardestSolves.length = 0
        hardestSolves.push(problem)
      }
    } else if (verdict && !['TESTING','SKIPPED'].includes(verdict)) {
      if (verdict === 'TIME_LIMIT_EXCEEDED') tle++
      const count = (failed.get(key)?.count || 0) + 1
      failed.set(key, {name, count})
    }
  }
  const [id, villain] = [...failed].sort((a,b) => b[1].count - a[1].count)[0] || []
  const contests = ratings.filter(c => inYear(c.ratingUpdateTimeSeconds))
    .sort((a,b) => a.ratingUpdateTimeSeconds - b.ratingUpdateTimeSeconds)
  // A carried rank is a snapshot. Earlier contests never contribute to 2026 changes.
  const prior = ratings.filter(c => c.ratingUpdateTimeSeconds < new Date(2026,0,1)/1000)
    .sort((a,b) => b.ratingUpdateTimeSeconds - a.ratingUpdateTimeSeconds)[0]
  const rating = (contests.at(-1) ?? prior)?.newRating
  const change = contests.length ? rating - contests[0].oldRating : 0
  const drop = contests.map(c => ({name:c.contestName, delta:c.newRating - c.oldRating}))
    .filter(c => c.delta < 0).sort((a,b) => a.delta - b.delta)[0]
  const peaks = leaders(hours), favoriteTags = leaders(tags)
  return {handle, total:rows.length, solved:solved.size, tle, hardest:hardestSolves[0], hardestSolves,
    gap, streak, peak:peaks[0], peaks, tag:favoriteTags[0], favoriteTags, villain:villain && {...villain, beat:solved.has(id)}, drop,
    rating, rank:rank(rating), change, contests:contests.length}
}

export function compare(a,b) {
  return a.solved - b.solved || (a.hardest?.rating ?? 0) - (b.hardest?.rating ?? 0) || a.change - b.change
}
