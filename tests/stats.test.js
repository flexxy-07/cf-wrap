import { cards } from '../src/cards.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { compare, summarize, rank } from '../src/stats.js'
import { createLoader } from '../src/api.js'

const at = day => new Date(2026,0,day,0,1).getTime()/1000
const row = (day, verdict='OK', name='A') => ({creationTimeSeconds:at(day),verdict,
  problem:{contestId:1,index:name,name,tags:['dp'],rating:1600}})
const contest = (day,oldRating,newRating) => ({ratingUpdateTimeSeconds:at(day),oldRating,newRating,contestName:'Round'})
const response = result => ({json:async()=>({status:'OK',result})})

test('local boundaries, unique solves, calendar gap, failures and rating chronology', () => {
  const s = summarize('abc',[row(366),row(0),row(5),row(1),row(1,'TIME_LIMIT_EXCEEDED'),row(1,'WRONG_ANSWER')],
    [contest(366,1500,0),contest(5,1600,1500),contest(1,1400,1600)])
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
  const a = row(300,'OK','A'), b = row(300,'OK','B')
  a.creationTimeSeconds += 17*3600
  b.creationTimeSeconds += 18*3600
  const s = summarize('example',[...older,b,a],[contest(366,950,2000),contest(-1,1000,950)])
  assert.deepEqual([s.total,s.solved,s.streak,s.gap,s.tle],[2,2,1,0,0])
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
  const s = summarize('example',[a,a,renamed,row(3,'WRONG_ANSWER'),row(6)],[])
  assert.deepEqual([s.total,s.solved,s.streak,s.gap],[4,1,3,2])
})
