// Side rounds are for fun. Only matchup() in stats.js decides the final scorecard.
const rules = {
  Submissions: {
    rule:'Higher submission count wins', value:p=>p.total,
    roast:'Somebody owes their keyboard an apology.', tie:'Same number of clicks. Different excuses.'
  },
  Solved: {
    rule:'Solve more distinct problems to win', value:p=>p.solved,
    roast:'One of you read the editorial a little faster.', tie:'Same solve count. The plot thickens.'
  },
  Villain: {
    rule:'Most failed attempts on one problem · Lower wins', value:p=>p.villain?.count ?? 0, lower:true,
    roast:'One problem just found its favorite customer.', tie:'Different battles. Same battle scars.'
  },
  'Time limit exceeded': {
    rule:'Lower timeout count wins', value:p=>p.tle, lower:true,
    roast:'One of you gave the judge time for a coffee.', tie:'The stopwatch refuses to take sides.'
  },
  'Peak hour': {
    rule:'Compare your busiest hours · Higher count wins', value:p=>p.peak[1],
    roast:'That hour deserves overtime pay.', tie:'Same peak traffic. No rush-hour champion.'
  },
  Disappearance: {
    rule:'Longest break without submissions · Shorter wins', value:p=>p.gap, lower:true,
    roast:'The judge nearly sent a search party.', tie:'Did you two coordinate your days off?'
  },
  'Comfort food': {
    rule:'Compare your top tags · Higher solve count wins', value:p=>p.tag?.[1] ?? (p.solved ? null : 0),
    roast:'One of you ordered the usual. Again.', tie:'Two regulars. Same-sized order.'
  },
  'Biggest kill': {
    rule:'Higher problem rating wins', value:p=>p.hardest?.rating ?? (p.solved ? null : 0),
    roast:'Someone just updated their résumé.', tie:'Same difficulty. Both claiming it was easy.'
  },
  Heartbreak: {
    rule:'Biggest rating drop · Smaller loss wins', value:p=>p.contests ? Math.abs(p.drop?.delta ?? 0) : null, lower:true,
    roast:'One rating graph needs a hug.', tie:'Equal damage. Group therapy it is.'
  }
}

export function roundResult(title,players) {
  if (title==='Prophecy') return {rule:'2027 predictions · Just for fun', label:'Bonus round'}
  const {rule,value,lower,roast,tie} = rules[title]
  const values = players.map(value)
  if (values.includes(null)) return {rule,label:'No contest',line:title==='Heartbreak'?'Both players need a rated contest.':title==='Comfort food'?'Both players need tag data.':'A problem rating is missing.'}
  if (values[0]===values[1]) {
    const clean = title==='Time limit exceeded' && !values[0]
    return {rule,draw:true,label:'Draw',line:clean?'Two clean runs. The clock takes the L.':tie}
  }
  const winner = (lower ? values[0]<values[1] : values[0]>values[1]) ? 0 : 1
  const loser = 1-winner
  let line = roast
  if (title==='Disappearance' && values[loser]<14) line='A tiny vacation still counts.'
  if (title==='Solved' && !values[loser]) line='Still waiting on that first green check.'
  return {rule,winner,label:'@'+players[winner].handle+' wins this round',line}
}

export function rivalCard(title,card,player) {
  if (title==='Prophecy') return [title,card[1],card[2]]
  if (title==='Peak hour') return [title,card[1],null,null,player.peak[1]+(player.peak[1]===1?' submission':' submissions')+' at peak']
  if (title==='Villain' && !card) return [title,0,null,null,'No failed attempts']
  if (title==='Heartbreak' && player.contests && !card) return [title,0,null,null,'No rating loss']
  if (!card) return null
  if (title==='Solved') return [title,card[1],null,null,player.solved===1?'Problem solved':'Problems solved']
  if (title==='Heartbreak') return [title,Math.abs(card[1]),null,null,'Points lost · '+card[4]]
  return [title,card[1],null,null,card[4]]
}
