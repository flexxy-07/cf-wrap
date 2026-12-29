import { roundResult, rivalCard } from '../src/rounds.js'
import { cards, storyDecks } from '../src/cards.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { matchup, compare, summarize, rank } from '../src/stats.js'
import { createLoader } from '../src/api.js'

const at = day => new Date(2026,0,day,0,1).getTime()/1000
const row = (day, verdict='OK', name='A') => ({creationTimeSeconds:at(day),verdict,
  problem:{contestId:1,index:name,name,tags:['dp'],rating:1600}})
const contest = (day,oldRating,newRating) => ({ratingUpdateTimeSeconds:at(day),oldRating,newRating,contestName:'Round'})
const response = result => ({json:async()=>({status:'OK',result})})

test('local boundaries, unique solves, calendar gap, failures and rating chronology', () => {
  const s = summarize('abc',[row(366),row(0),row(5),row(1),row(1,'TIME_LIMIT_EXCEEDED'),row(1,'WRONG_ANSWER')],
    [contest(366,1500,0),contest(5,1600,1500),contest(1,1400,1600)],new Date(2026,0,6))
  assert.deepEqual([s.total,s.solved,s.gap,s.tle,s.change,s.drop.delta],[4,1,3,1,100,-100])
  assert.deepEqual(s.peak,[0,4])
  assert.deepEqual(s.tag,['dp',1])
  assert.deepEqual(s.villain,{name:'A',count:2,beat:true})
  assert.equal(s.rank,'Specialist')
  assert.equal(rank(1600),'Expert')
})
test('empty year and unsolved year', () => {
  assert.throws(()=>summarize('abc',[row(0)],[]),/no submissions/)
  const s = summarize('abc',[row(2,'WRONG_ANSWER')],[])
  assert.deepEqual([s.solved,s.tag,s.hardest,s.villain.beat,s.contests],[0,undefined,undefined,false,0])
})
test('comparison uses solves, difficulty, delta, then draw', () => {
  const a = {solved:2,hardest:{rating:1700},change:-50}
  assert.ok(compare(a,{...a,solved:1,hardest:{rating:3000}})>0)
  assert.ok(compare(a,{...a,hardest:null,change:500})>0)
  assert.ok(compare(a,{...a,change:0})<0)
  assert.equal(compare(a,a),0)
})
test('validates both first, spaces requests across players and omits credentials',async()=>{
  const log = []
  const load = createLoader((url,options)=>{
    assert.equal(options.credentials,'omit')
    const method = url.split('user.')[1].split('?')[0]
    log.push(method)
    return response(method==='status'?[row(1)]:[])
  },ms=>log.push(ms))
  await assert.rejects(load(['abc','x?']),/3–24/)
  await assert.rejects(load(['abc','ABC']),/different/)
  assert.equal(log.length,0)
  assert.equal((await load(['abc','def'])).length,2)
  assert.deepEqual(log.slice(0,7),['status',2100,'rating',2100,'status',2100,'rating'])
})
test('distinguishes unknown handle and outage', async()=>{
  await assert.rejects(createLoader(()=>({json:()=>({status:'FAILED',comment:'handle: User not found'})}),()=>{})(['abc']),/find abc/)
  await assert.rejects(createLoader(()=>Promise.reject(),()=>{})(['abc']),/unavailable/)
})
test('zero TLE has its own roast and only losses get heartbreak',()=>{
  const s = summarize('abc',[row(1)],[contest(1,1550,1500)])
  const deck = cards(s).filter(Boolean)
  assert.equal(deck.find(c=>c[0]==='Heartbreak')[1],-50)
  assert.equal(deck.find(c=>c[0]==='Time limit exceeded')[3],null)
  assert.ok(!deck.some(c=>c[0]==='Villain'))
  assert.ok(!cards({...s,drop:null}).filter(Boolean).some(c=>c[0]==='Heartbreak'))
})
test('43 lifetime solves, two this year, one active day and a carried rank',()=>{
  const older = Array.from({length:41},(_,i)=>row(-i,'OK','old'+i))
  const a = row(340,'OK','A'), b = row(340,'OK','B')
  a.creationTimeSeconds += 17*3600
  b.creationTimeSeconds += 18*3600
  const s = summarize('example',[...older,b,a],[contest(366,950,2000),contest(-1,1000,950)],new Date(2026,11,29))
  assert.deepEqual([s.total,s.solved,s.streak,s.gap,s.tle],[2,2,1,339,0])
  assert.deepEqual([s.rank,s.rating,s.contests,s.change,s.drop],['Newbie',950,0,0,undefined])
  assert.deepEqual(s.peaks,[[17,1],[18,1]])
  assert.deepEqual(s.tag,['dp',2])
  const deck = cards(s).filter(Boolean)
  assert.equal(deck.find(c=>c[0]==='Peak hour')[1],'5 PM · 6 PM')
  assert.equal(deck.find(c=>c[0]==='Biggest kill')[4],'A · B')
})
test('streak uses distinct local days, repeated page rows and renamed solves count once',()=>{
  const a = {...row(1),id:9}
  const renamed = row(2)
  renamed.problem.name='Edited title'
  const s = summarize('example',[a,a,renamed,row(3,'WRONG_ANSWER'),row(6)],[],new Date(2026,0,7))
  assert.deepEqual([s.total,s.solved,s.streak,s.gap],[4,1,3,2])
})
test('breaks include the start and end of the year, exclude today and stop in December',()=>{
  function check(days,now,expected,detail) {
    const s = summarize('example',days.map(d=>row(d)),[],now)
    const card = cards(s).find(c=>c?.[0]==='Disappearance')
    assert.deepEqual([card[1],card[4]],[expected,detail])
  }
  check([340,340],new Date(2026,11,29),'339 days','Jan 1 – Dec 5')
  check([1,2],new Date(2026,0,3,23),'0 days','No full days missed so far')
  check([1,3],new Date(2026,0,5),'1 day','Jan 2')
  check([1,3],new Date(2026,0,8),'4 days','Jan 4 – Jan 7')
  check([1],new Date(2027,5,1),'364 days','Jan 2 – Dec 31')
})
test('winner explanation uses the deciding stat in player order',()=>{
  const a = {solved:2,hardest:{rating:900},change:10}
  assert.equal(matchup(a,{...a,solved:3}).reason,'Unique solves · 2 vs 3')
  assert.equal(matchup(a,{...a,hardest:{rating:800}}).reason,'Hardest problem rating · 900 vs 800')
  assert.equal(matchup(a,{...a,change:-5}).reason,'Rating change · 10 vs -5')
})
test('pagination collects every submission before loading ratings',async()=>{
  const stages = []
  const load = createLoader(url=>{
    stages.push(new URL(url).searchParams.get('from') ?? 'rating')
    if(url.includes('user.rating')) return response([])
    return response(url.includes('from=1&')?Array(5000).fill(row(2)):[row(1)])
  },()=>{})
  const [player] = await load(['example'])
  assert.deepEqual(stages,['1','5001','rating'])
  assert.equal(player.total,5001)
})
test('prophecy varies across recaps and players and uses real stats',()=>{
  const s = summarize('abc',[row(1)],[])
  const [left,right] = storyDecks([s,{...s,handle:'abk'}],0)
  assert.notEqual(left.at(-1)[2],right.at(-1)[2])
  const predictions = Array.from({length:8},(_,i)=>cards(s,i).at(-1)[2])
  assert.equal(new Set(predictions).size,8)
  assert.ok(predictions.some(line=>line.includes('1700')))
  assert.ok(predictions.some(line=>line.includes('dp')))
  assert.notEqual(cards(s,0).at(-1)[2],cards({...s,handle:'abd'},0).at(-1)[2])
  const empty = summarize('abc',[row(2,'WRONG_ANSWER')],[])
  assert.equal(cards(empty,1).at(-1)[1],'First AC')
  assert.notEqual(cards(empty,1).at(-1)[2],cards(empty,2).at(-1)[2])
})
test('rival rounds compare the stated parameter, including ties and lower-is-better rounds',()=>{
  const left = {total:30,solved:17,peak:[3,8],tag:['dp',5],hardest:{rating:1400},
    villain:{count:6},gap:45,tle:3,contests:1,drop:{delta:-15}}
  const right = {total:38,solved:10,peak:[22,4],tag:['math',6],hardest:{rating:1200},
    villain:{count:2},gap:4,tle:8,contests:2,drop:{delta:-42}}
  for(const [title,winner] of Object.entries({
    Submissions:1,Solved:0,Villain:1,'Time limit exceeded':0,'Peak hour':0,
    Disappearance:1,'Comfort food':1,'Biggest kill':0,Heartbreak:0
  })){
    assert.equal(roundResult(title,[left,right]).winner,winner,title)
    assert.equal(roundResult(title,[right,left]).winner,1-winner,title)
    assert.equal(roundResult(title,[left,left]).label,'Draw')
  }
  assert.equal(roundResult('Prophecy',[left,right]).label,'Bonus round')
  assert.equal(compare(left,right)>0,true)
})
test('missing history does not win a round, and no losses means zero',()=>{
  const rated = {contests:1,drop:{delta:-7},hardest:{rating:800},solved:1}
  assert.equal(roundResult('Heartbreak',[rated,{contests:0}]).label,'No contest')
  assert.equal(roundResult('Heartbreak',[rated,{contests:1}]).winner,1)
  assert.equal(rivalCard('Heartbreak',null,{contests:1})[1],0)
  assert.equal(roundResult('Biggest kill',[rated,{solved:2}]).label,'No contest')
  assert.equal(roundResult('Biggest kill',[rated,{solved:0}]).winner,0)
})
