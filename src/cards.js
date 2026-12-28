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

function prophecy(s, roll) {
  const [hour] = s.peak
  const title = !s.solved ? 'First AC' : s.rating >= 2400 ? 'Legendary' :
    s.rating >= 1400 ? 'Grandmaster' : 'Specialist'
  const lines = !s.solved ? [
    'Your first green verdict lands in January. Screenshot it twice.',
    'One tiny off-by-one fix and the judge finally says yes.',
    'Your first solve arrives five minutes after you swear you’re done.'
  ] : [
    'By June, you’ll be the one writing the editorial.',
    'One August contest will make your group chat suspicious.',
    'Your December comeback starts with a suspiciously easy Problem A.',
    hour<6 ? 'The winning submission lands at '+clock(hour)+'. Who needs sleep?' :
      'Your next big win lands at '+clock(hour)+'. Same time as usual.',
    s.tle ? 'You’ll trade a nested loop for a standing ovation.' :
      'Your code will finish before you can switch tabs.',
    s.tag ? 'You’ll spot a '+s.tag[0]+' problem before the tags load.' :
      'One practice round will turn into a winning streak.',
    s.gap>30 ? 'The comeback tour sells out. Even the judge wants tickets.' :
      'Your next streak will outlast your keyboard.',
    s.hardest ? 'You’ll solve a '+(s.hardest.rating+100)+' and call it a warm-up.' :
      'You’ll get a green verdict before the tea gets cold.'
  ]
  const offset = [...s.handle.toLowerCase()].reduce((n,c)=>n*31%10007+c.charCodeAt(0),s.solved)
  return ['Prophecy',title,lines[(offset+roll)%lines.length],null,'2027 forecast · Just for fun']
}

export function storyDecks(players, roll) {
  const decks = players.map(player=>cards(player,roll))
  if (decks.length===2 && decks[0].at(-1)[2]===decks[1].at(-1)[2]) {
    decks[1] = cards(players[1],roll+1)
  }
  return decks
}

export function cards(s, roll = 0) {
  const {total, solved, villain:v, tle, peak:[hour], gap, tag, hardest, drop} = s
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
    prophecy(s,roll)
  ]
}
