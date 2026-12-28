function list(values) {
  return values.slice(0,2).join(' · ') + (values.length > 2 ? ' + ' + (values.length-2) + ' more' : '')
}
const clock = hour => (hour%12||12)+(hour<12?' AM':' PM')

export function cards(s) {
  const {total, solved, villain:v, tle, peak:[hour], gap, tag, hardest, drop} = s
  const prophecy = s.rating >= 1400 ? 'Grandmaster' : 'Specialist'
  return [
    ['Submissions',total,total>100?'Your keyboard wants a word.':total===1?'One shot. Very cinematic.':'Every click counted. Even those.',null,
      'Longest submission streak · '+s.streak+(s.streak===1?' day':' days')],
    ['Solved',solved,!solved?'The judge played hard to get.':solved===1?'One down. A few thousand to go.':'Some without the editorial, we assume.',solved?'AC':null,'Unique '+(solved===1?'problem':'problems')+' accepted in 2026'],
    v && ['Villain',v.count,v.beat?'You got the last laugh.':'It won.', 'WA',v.name+' · '+(v.beat?'Beaten':'Unbeaten')],
    ['Time limit exceeded',tle,!tle?'The clock never caught you.':tle>1?'O(n²) and a dream.':'Just a second too late.',tle?'TLE':null],
    ['Peak hour',list(s.peaks.map(([h])=>clock(h))),s.peaks.length>1?'Even your schedule is tied.':hour<6?'Go to sleep.':hour<12?'Before breakfast? Bold.':'Your prime time. Literally.',null,'Local time · '+s.peak[1]+(s.peak[1]===1?' submission':' submissions')+(s.peaks.length>1?' each':'')],
    gap && ['Disappearance',gap,gap>14?'We filed a missing person report.':'A short break from the judge.',null,gap===1?'Day away':'Days away'],
    tag && ['Comfort food',list(s.favoriteTags.map(([name])=>name)),tag[1]>1?'You keep going back to it.':'A taste of things to come.',null,tag[1]+' solved'+(s.favoriteTags.length>1?' per tag':'')],
    hardest && ['Biggest kill',hardest.rating,'Mention this at every opportunity.','AC',list(s.hardestSolves.map(p=>p.name))],
    drop && ['Heartbreak',drop.delta,'We do not talk about this.','WA',drop.name],
    ['Prophecy',solved?prophecy:'First AC',solved?'By March. Which March, unclear.':'2027 is your year. The judge has been warned.',null,'2027 prediction']
  ]
}
