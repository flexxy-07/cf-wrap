function list(values) {
  return values.slice(0,2).join(' · ') + (values.length > 2 ? ' + ' + (values.length-2) + ' more' : '')
}
const clock = hour => (hour%12||12)+(hour<12?' AM':' PM')

const dateLabel = offset => new Date(2026,0,offset+1).toLocaleDateString('en-US',{month:'short',day:'numeric'})

export const descriptions = {
  Submissions:'Total attempts, including retries on the same problem',
  Solved:'Distinct problems solved at least once',
  Villain:'Most failed attempts on a single problem',
  'Time limit exceeded':'Submissions that ran out of time',
  'Peak hour':'Busiest hour of the day across all submissions',
  Disappearance:'Longest stretch of full days without a submission',
  'Comfort food':'Most common tag among solved problems',
  'Biggest kill':'Highest difficulty rating of a problem solved',
  Heartbreak:'Most rating points lost in one contest',
  Prophecy:'A playful prediction for 2027'
}

export function missingDetail(title,s) {
  if (title==='Villain') return 'No failed attempts'
  if (title==='Heartbreak') return s.contests?'No rating losses':'No rated contests'
  if (!s.solved) return 'No problems solved'
  return title==='Comfort food'?'No tagged solves':'No rated problems solved'
}

export function cards(s) {
  const {total, solved, villain:v, tle, peak:[hour], gap, tag, hardest, drop} = s
  const prophecy = s.rating >= 1400 ? 'Grandmaster' : 'Specialist'
  return [
    ['Submissions',total,total>100?'Your keyboard wants a word.':total===1?'One shot. Very cinematic.':'Every click counted. Even those.',null,
      'Longest submission streak · '+s.streak+(s.streak===1?' day':' days')],
    ['Solved',solved,!solved?'The judge played hard to get.':solved===1?'One down. A few thousand to go.':'Some without the editorial, we assume.',solved?'AC':null,'Unique '+(solved===1?'problem':'problems')+' accepted in 2026'],
    v && ['Villain',v.count,v.beat?'You got the last laugh.':'It won.', 'WA',v.name+' · '+(v.beat?'Beaten':'Unbeaten')],
    ['Time limit exceeded',tle,!tle?'The clock never caught you.':tle>1?'O(n²) and a dream.':'Just a second too late.',tle?'TLE':null,tle+' of '+total+(total===1?' submission':' submissions')],
    ['Peak hour',list(s.peaks.map(([h])=>clock(h))),s.peaks.length>1?'Even your schedule is tied.':hour<6?'Go to sleep.':hour<12?'Before breakfast? Bold.':'Your prime time. Literally.',null,'Local time · '+s.peak[1]+(s.peak[1]===1?' submission':' submissions')+(s.peaks.length>1?' each':'')],
    ['Disappearance',gap+(gap===1?' day':' days'),
      !gap?'The judge knows you by name.':gap>14?'We filed a missing person report.':'Even your keyboard needs a break.',null,
      !gap?'No full days missed so far':dateLabel(s.gapStart)+(gap>1?' – '+dateLabel(s.gapStart+gap-1):'')],
    tag && ['Comfort food',list(s.favoriteTags.map(([name])=>name)),tag[1]>1?'You keep going back to it.':'A taste of things to come.',null,tag[1]+' solved'+(s.favoriteTags.length>1?' per tag':'')],
    hardest && ['Biggest kill',hardest.rating,'Mention this at every opportunity.','AC',list(s.hardestSolves.map(p=>p.name))],
    drop && ['Heartbreak',drop.delta,'We do not talk about this.','WA',drop.name],
    ['Prophecy',solved?prophecy:'First AC',solved?'By March. Which March, unclear.':'2027 is your year. The judge has been warned.',null,'Just for fun · No points at stake']
  ]
}
