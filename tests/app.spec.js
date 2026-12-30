import { test, expect } from '@playwright/test'

test('loads the recap', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('CF Recap 2026')
  await expect(page.locator('h1')).toContainText('CF Recap')
  await expect(page.locator('footer')).toHaveCount(0)
  await page.evaluate(()=>document.fonts.ready)
  await page.screenshot({path:test.info().outputPath('home.png')})
  await expect(page.getByText('Your year in wrong answers.')).toBeVisible()
})
async function mock(page, rated=false) {
  await page.route('https://codeforces.com/api/**',route=>{
    const time = new Date(2026,5,1).getTime()/1000
    const problem = {contestId:17,index:'A',name:'Sample',tags:['greedy'],rating:1800}
    const result = route.request().url().includes('user.status') ?
      ['TIME_LIMIT_EXCEEDED',route.request().url().includes('rival')?'WRONG_ANSWER':'OK'].map((verdict,i)=>({verdict,problem,creationTimeSeconds:time+i*864000})) : rated?[{ratingUpdateTimeSeconds:time,oldRating:1500,newRating:1460,contestName:'Round 42'}]:[]
    return route.fulfill({json:{status:'OK',result},headers:{'Access-Control-Allow-Origin':'*'}})
  })
  await page.goto('/')
  await page.locator('#player').fill('mock_user')
}
test('solo cards and refresh',async({page})=>{
  await mock(page)
  await page.getByText('Get my Recap',{exact:false}).click()
  await expect(page.getByText(/No rated contests/)).toBeVisible()
  for(const title of ['Submissions','Solved','Villain','Time limit exceeded','Peak hour','Disappearance','Comfort food','Biggest kill','Prophecy']){
    await expect(page.locator('h2')).toHaveText(title)
    if (title==='Disappearance') await page.screenshot({path:test.info().outputPath('desktop.png'),animations:'disabled'})
    if (title==='Solved') await expect(page.locator('.verdict small')).toHaveText('Unique problem accepted in 2026')
    await page.keyboard.press('ArrowRight')
  }
  expect(page.url()).not.toContain('mock_user')
  await page.reload()
  await expect(page.locator('#player')).toHaveValue('')
})
test('mobile versus scorecard and PNG',async({page})=>{
  await page.setViewportSize({width:375,height:812})
  await page.emulateMedia({reducedMotion:'reduce'})
  await mock(page)
  await page.screenshot({path:test.info().outputPath('mobile.png')})
  await page.getByText('+ Add a rival').click()
  await page.locator('#rival').fill('rival')
  await page.locator('form .primary').click()
  await expect(page.locator('.challenger strong')).toHaveText(['@mock_user','@rival'])
  await expect(page.locator('.judging')).not.toContainText(/request|retry|Step|Codeforces|rating history/i)
  expect(await page.evaluate(()=>document.getAnimations().length)).toBe(0)
  await page.screenshot({path:test.info().outputPath('duel.png')})
  await expect(page.getByText('May the best debugger win.')).toBeVisible()
  await expect(page.locator('.verdict')).toHaveCount(2,{timeout:13000})
  for(let i=0;i<9;i++){
    expect(await page.evaluate(()=>document.getAnimations().length)).toBe(0)
    await expect(page.locator('.metric')).toHaveCount(1)
    await expect(page.locator('.player-name')).toHaveText(['@mock_user','@rival'])
    if(i===0) await expect(page.locator('.round-verdict b')).toHaveText('Draw')
    if(i===1) {
      await expect(page.locator('[data-won] .player-name')).toHaveText('@mock_user')
      await expect(page.locator('.round-verdict b')).toHaveText('@mock_user wins this round')
      await page.screenshot({path:test.info().outputPath('round.png')})
    }
    if(i===8) await expect(page.locator('.round-verdict b')).toHaveText('Bonus round')
    if (i===5) {
      await expect(page.getByText('Longest break without submissions · Shorter wins')).toBeVisible()
      await page.screenshot({path:test.info().outputPath('break.png')})
    }
    if (i===7) await expect(page.getByText('No problems solved',{exact:true})).toBeVisible()
    await expect(page.getByText('Next →')).toBeInViewport({ratio:1})
    await page.getByText('Next →').click()
  }
  await expect(page.getByText('Unique solves · 1 vs 0')).toBeVisible()
  await expect(page.getByText('@mock_user wins!')).toBeVisible()
  expect(await page.evaluate(()=>document.getAnimations().length)).toBe(0)
  await expect(page.getByText('Save scorecard ↓')).toBeEnabled()
  await page.screenshot({path:test.info().outputPath('score.png')})
  await expect(page.getByText('Save scorecard ↓')).toBeInViewport({ratio:1})
  const pending = page.waitForEvent('download')
  await page.getByText('Save scorecard ↓').click()
  const download = await pending
  expect(download.suggestedFilename()).toBe('cf-recap-2026-versus.png')
  const bytes = await (await import('node:fs/promises')).readFile(await download.path())
  await download.saveAs(test.info().outputPath('versus.png'))
  expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([1080,1920])
})
test('judging shows the wait, cancels and preserves input for retry', async({page})=>{
  await page.setViewportSize({width:375,height:700})
  const level=await monitorAudio(page)
  await mock(page)
  const calls = []
  page.on('request',req=>{if(req.url().startsWith('https://codeforces.com/')) calls.push(Date.now())})
  await page.locator('form .primary').click()
  await expect.poll(()=>calls.length).toBe(1)
  await expect(page.locator('.judging')).not.toContainText(/request|retry|Step|Codeforces|rating history/i)
  await expect(page.locator('.quip')).toBeInViewport({ratio:1})
  await expect.poll(level).toBeGreaterThan(.05)
  await page.screenshot({path:test.info().outputPath('judging.png')})
  await page.keyboard.press('Escape')
  await expect(page.locator('#player')).toHaveValue('mock_user')
  await page.locator('form .primary').click()
  await expect(page.getByText('@mock_user')).toBeVisible()
  await expect(page.locator('.verdict')).toBeVisible({timeout:9000})
  await expect.poll(level).toBeGreaterThan(.18)
  expect(await page.evaluate(()=>window.tracks.length)).toBe(1)
  expect(calls.length).toBe(3)
  expect(calls[1]-calls[0]).toBeGreaterThanOrEqual(2000)
})
test('cancel an in-flight request',async({page})=>{
  await page.goto('/')
  await page.route('https://codeforces.com/api/**',()=>{})
  await page.locator('#player').fill('example')
  await page.locator('form .primary').click()
  await expect(page.getByText('Wrapping up your year.')).toBeVisible()
  await page.screenshot({path:test.info().outputPath('waiting.png')})
  await expect(page.getByText(/Taking a little longer/)).toBeVisible({timeout:13000})
  await page.getByText('Cancel ×').click()
  await expect(page.locator('#player')).toHaveValue('example')
  await expect(page.getByRole('alert')).toHaveCount(0)
})
test('each metric has a distinct animated scene and visible mobile navigation',async({page})=>{
  await page.setViewportSize({width:375,height:740})
  await mock(page,true)
  await page.locator('form .primary').click()
  const sprites = new Set()
  for(let i=0;i<10;i++){
    await expect(page.locator('.page-count')).toHaveText((i+1)+' / 11')
    const art = page.locator('.pixel-art')
    await expect(art).toBeVisible()
    sprites.add(await art.innerHTML())
    await expect.poll(()=>art.evaluate(el=>el.getAnimations({subtree:true}).length)).toBeGreaterThan(1)
    await expect(page.getByText('Next →')).toBeInViewport({ratio:1})
    await page.screenshot({path:test.info().outputPath('scene'+i+'.png'),animations:'disabled'})
    await page.keyboard.press('ArrowRight')
  }
  expect(sprites.size).toBe(10)
  await expect(page.locator('canvas')).toBeVisible()
})
test('long headlines scale to their cards without splitting words',async({page})=>{
  await page.setViewportSize({width:986,height:764})
  await mock(page,true)
  await page.locator('form .primary').click()
  await expect(page.locator('.verdict')).toBeVisible()
  const headline = page.locator('.numbers strong')
  for (let i=0;i<10;i++){
    if(i===6 || i===9){
      await expect(headline).toHaveText(i===6?'greedy':'Grandmaster')
      for(const [width,height] of [[986,764],[375,812],[768,860]]){
        await page.setViewportSize({width,height})
        await page.evaluate(()=>document.fonts.ready)
        await expect.poll(()=>headline.evaluate(el=>{
          const style = getComputedStyle(el)
          return el.scrollWidth<=el.clientWidth+1 && el.offsetHeight<=parseFloat(style.lineHeight)+1 &&
            (window.innerWidth!==986 || parseFloat(style.fontSize)>=(el.textContent==='greedy'?100:80))
        }),{timeout:1500}).toBe(true)
        if(width===986) await page.screenshot({path:test.info().outputPath('fit'+i+'.png'),animations:'disabled'})
      }
    }
    if(i!==9) await page.keyboard.press('ArrowRight')
  }
  const prediction = await page.locator('.verdict p').innerText()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.verdict p')).toHaveText(prediction)
})
test('solo poster and tied rivals with long handles',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await mock(page,true)
  await page.locator('form .primary').click()
  await expect(page.locator('.verdict')).toBeVisible()
  for(let i=0;i<10;i++) await page.keyboard.press('ArrowRight')
  await expect(page.getByText('Save scorecard ↓')).toBeEnabled()
  await page.screenshot({path:test.info().outputPath('soloPreview.png')})
  const pending = page.waitForEvent('download')
  await page.getByText('Save scorecard ↓').click()
  const png = await pending
  expect(png.suggestedFilename()).toBe('cf-recap-2026.png')
  await png.saveAs(test.info().outputPath('solo.png'))
  const bytes = await (await import('node:fs/promises')).readFile(await png.path())
  expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([1080,1920])
  await page.getByText('Restart').click()
  await page.setViewportSize({width:375,height:812})
  await page.locator('#player').fill('aVeryLongExampleHandle01')
  await page.getByText('+ Add a rival').click()
  await page.locator('#rival').fill('aVeryLongExampleHandle02')
  await page.locator('form .primary').click()
  await expect(page.locator('.verdict')).toHaveCount(2,{timeout:13000})
  for(let i=0;i<10;i++) await page.keyboard.press('ArrowRight')
  await expect(page.getByText('It’s a draw!')).toBeVisible()
  await expect(page.getByText('Save scorecard ↓')).toBeEnabled()
  await page.screenshot({path:test.info().outputPath('draw.png'),fullPage:true})
})
test('buttons, arrows and swipes animate in the direction of travel',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await mock(page)
  await page.locator('form .primary').click()
  await page.getByText('Next →').click()
  const story = page.locator('.story')
  await expect(story).toHaveAttribute('data-direction','forward')
  await expect(page.locator('h2')).toHaveText('Solved')
  await expect.poll(()=>page.evaluate(()=>document.getAnimations().map(a=>a.animationName))).toEqual(
    expect.arrayContaining(['slideAway','slideOver']))
  await page.evaluate(()=>{
    for (const anim of document.getAnimations()) {
      if (anim.effect.getTiming().iterations===1) {
        anim.pause()
        anim.currentTime = 210
      }
    }
  })
  await page.screenshot({path:test.info().outputPath('midway.png')})
  await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='paused').forEach(a=>a.play()))
  await page.keyboard.press('ArrowLeft')
  await expect(story).toHaveAttribute('data-direction','back')
  await expect(page.locator('h2')).toHaveText('Submissions')
  await page.locator('.stage').evaluate(el=>{
    function emit(type,x) {
      const touch = new Touch({identifier:1,target:el,clientX:x,clientY:320})
      el.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:[touch],changedTouches:[touch]}))
    }
    emit('touchstart',300)
    emit('touchmove',270)
    emit('touchend',270)
    if (el.classList.contains('dragging')) throw Error('Short swipe did not release')
    emit('touchstart',300)
    emit('touchmove',200)
    if (getComputedStyle(el).translate!=='-65px') throw Error('Card did not track finger')
    emit('touchend',70)
  })
  await expect(page.locator('h2')).toHaveText('Solved')
  await expect(story).toHaveAttribute('data-direction','forward')
  await expect(page.locator('.progress .filled')).toHaveCount(2)
  await page.getByText('← Back').click()
  await expect(story).toHaveAttribute('data-direction','back')
  await expect(page.locator('.progress .filled')).toHaveCount(1)
  for (const key of ['ArrowRight','ArrowRight','ArrowRight','ArrowLeft']) await page.keyboard.press(key)
  await expect(page.locator('h2')).toHaveText('Villain')
  await expect(page.locator('.progress .filled')).toHaveCount(3)
})
test('homepage party stays inside the artwork and respects reduced motion',async({page})=>{
  await page.goto('/')
  await page.evaluate(()=>document.fonts.ready)
  const art = page.locator('.hero .art')
  const delays = await art.locator('.bloom').evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).animationDelay))
  expect(new Set(delays).size).toBe(4)
  for(const [width,height] of [[1280,760],[375,812]]){
    await page.setViewportSize({width,height})
    const frames = []
    for (const time of [900,2700,4500,6300]) {
      frames.push(await art.evaluate((svg,t)=>{
        for (const a of svg.getAnimations({subtree:true})){
          a.pause()
          a.currentTime=t
        }
        const blooms = [...svg.querySelectorAll('.bloom')]
        return {
          active:blooms.filter(n=>Number(getComputedStyle(n).opacity)>.1).length,
          lift:getComputedStyle(svg.querySelector('.trophy')).transform,
          form:document.querySelector('form').getBoundingClientRect().top
        }
      },time))
      if(time===900) await page.screenshot({path:test.info().outputPath('party'+width+'.png')})
    }
    expect(frames.every(f=>f.active>0 && f.active<=2)).toBe(true)
    expect(new Set(frames.map(f=>f.lift)).size).toBeGreaterThan(1)
    expect(new Set(frames.map(f=>f.form)).size).toBe(1)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(()=>art.evaluate(svg=>svg.getAnimations({subtree:true}).length)).toBe(0)
  await expect(page.locator('#player')).toBeInViewport()
})
test('rival intro keeps both long handles visible and allows cancel',async({page})=>{
  await mock(page)
  const handles = ['aVeryLongExampleHandle01','aVeryLongExampleHandle02']
  await page.locator('#player').fill(handles[0])
  await page.getByText('+ Add a rival').click()
  await page.locator('#rival').fill(handles[1])
  await page.locator('form .primary').click()
  await expect(page.locator('.challenger strong')).toHaveText(handles.map(h=>'@'+h))
  await expect(page.locator('.fighter')).toHaveCount(2)
  await expect(page.locator('.judging')).not.toContainText(/request|retry|step|Codeforces|rating history/i)
  await page.screenshot({path:test.info().outputPath('duelDesktop.png'),animations:'disabled'})
  await page.setViewportSize({width:320,height:568})
  await expect(page.locator('.quip')).toBeInViewport({ratio:1})
  await page.screenshot({path:test.info().outputPath('duelSmall.png'),animations:'disabled'})
  await page.getByText('Cancel ×').click()
  await expect(page.locator('#player')).toHaveValue(handles[0])
  await expect(page.locator('#rival')).toHaveValue(handles[1])
})
test('face-off crowns a round winner and keeps the overall scoring separate',async({page})=>{
  const level=await monitorAudio(page)
  await mock(page,true)
  await page.getByText('+ Add a rival').click()
  await page.locator('#rival').fill('rival')
  await page.locator('form .primary').click()
  await expect(page.locator('.face-off')).toBeVisible({timeout:13000})
  await page.getByText('Next →').click()
  await expect(page.locator('.celebrate')).toHaveCount(1)
  await expect(page.locator('.round-verdict')).toContainText('@mock_user wins this round')
  const latestCue = ()=>page.evaluate(()=>window.cues.at(-1)?.[0])
  await expect.poll(latestCue).toBeCloseTo(.46)
  expect(await page.locator('.celebrate').evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.animationName==='crownDrop'))).toBe(true)
  await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished)))
  await expect(page.locator('.progress')).toBeInViewport({ratio:1})
  await expect(page.getByText('Next →')).toBeInViewport({ratio:1})
  await page.screenshot({path:test.info().outputPath('battle.png')})
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-won] .player-name')).toHaveText('@mock_user')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.round-verdict b')).toHaveText('Draw')
  await expect(page.locator('.celebrate')).toHaveCount(0)
  await expect.poll(latestCue).toBeCloseTo(.56)
  await page.emulateMedia({reducedMotion:'reduce'})
  for(let i=0;i<10;i++) await page.keyboard.press('ArrowRight')
  await expect(page.locator('canvas')).toBeVisible()
  await expect.poll(latestCue).toBeCloseTo(1.12)
  await checkScoreMusic(page,level)
})
for (const dual of [false,true]) {
  test((dual?'rival':'solo')+' playback advances, pauses and stops on the scorecard',async({page})=>{
    test.setTimeout(45000)
    await page.setViewportSize({width:375,height:812})
    await page.emulateMedia({reducedMotion:dual?'reduce':'no-preference'})
    await mock(page)
    if (dual) {
      await page.getByText('+ Add a rival').click()
      await page.locator('#rival').fill('rival')
    }
    await page.locator('form .primary').click()
    await expect(page.locator('h2')).toHaveText('Submissions',{timeout:12000})
    const progress = ()=>page.locator('.progress').evaluate(el=>Number(el.style.getPropertyValue('--played')))
    await expect.poll(progress).toBeGreaterThan(0.05)
    await expect(page.locator('.playback')).toHaveCount(0)
    await page.keyboard.press('Space')
    const pausedAt = await progress()
    await page.waitForTimeout(250)
    expect(await progress()).toBe(pausedAt)
    await page.keyboard.press('Space')
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
    })
    const hiddenAt = await progress()
    await page.waitForTimeout(300)
    expect(await progress()).toBe(hiddenAt)
    await page.evaluate(()=>{
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(page.locator('h2')).toHaveText('Solved',{timeout:dual?9400:7400})
    const area = page.locator('.stage')
    await area.hover()
    await page.mouse.down()
    const heldAt = await progress()
    await page.waitForTimeout(650)
    expect(await progress()).toBe(heldAt)
    await page.mouse.up()
    await expect.poll(progress).toBeGreaterThan(heldAt)
    await expect(page.locator('h2')).toHaveText('Solved')
    await page.locator('.verdict strong').first().click()
    await expect(page.locator('h2')).toHaveText('Villain')
    expect(await progress()).toBeLessThan(.2)
    for(let i=0;i<6;i++) await page.keyboard.press('ArrowRight')
    await expect(page.locator('h2')).toHaveText('Prophecy')
    await expect(page.getByText('Save scorecard ↓')).toBeEnabled({timeout:dual?9600:7600})
    await expect(page.locator('[data-playing]')).toHaveCount(0)
    await expect(page.locator('.playback')).toHaveCount(0)
  })
}
test('touch hold never selects or skips and a tap advances once',async({browser})=>{
  const page = await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  await mock(page)
  await page.locator('form .primary').tap()
  const text = page.locator('.verdict strong')
  await expect(text).toBeVisible()
  await expect(text).toHaveCSS('user-select','none')
  const cdp=await page.context().newCDPSession(page)
  const {x,y,width,height}=await text.boundingBox()
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+10,y:y+height/2}]})
  await page.waitForTimeout(850)
  expect(await page.evaluate(()=>window.getSelection().toString())).toBe('')
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await page.waitForTimeout(400)
  await expect(page.locator('h2')).toHaveText('Submissions')
  await text.tap()
  await expect(page.locator('h2')).toHaveText('Solved')
  await page.waitForTimeout(550)
  await expect(page.locator('h2')).toHaveText('Solved')
  await page.close()
})
async function checkScoreMusic(page,level){
  await expect.poll(()=>page.evaluate(()=>{
    const current=window.tracks.at(-1)
    return window.tracks.length>1 && !current.ended &&
      window.tracks.slice(0,-1).every(t=>t.ended && t.buffer!==current.buffer)
  })).toBe(true)
  await expect.poll(level).toBeGreaterThan(.12)
  expect(await level()).toBeLessThan(.15)
}

async function monitorAudio(page){
  await page.addInitScript(()=>{
    window.cues = []
    window.tracks = []
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function(node,...args){
      this.nextNode = node
      return connect.call(this,node,...args)
    }
    const play = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function(...args){
      if(this.loop){
        window.tracks.push(this)
        this.addEventListener('ended',()=>this.ended=true)
      } else window.cues.push([this.buffer.duration,this.playbackRate.value])
      return play.apply(this,args)
    }
  })
  return ()=>page.evaluate(()=>{
    const track=window.tracks.at(-1)
    if(!track || track.ended) return 0
    return track.nextNode.gain.value * track.nextNode.nextNode.gain.value
  })
}
test('loading stays audible and crossfades only once the battle track is ready',async({page})=>{
  const level=await monitorAudio(page)
  await mock(page)
  let release
  const ready=new Promise(resolve=>{release=resolve})
  await page.route(/battle.*\.mp3/,async route=>{
    await ready
    await route.continue()
  })
  await page.getByText('+ Add a rival').click()
  await page.locator('#rival').fill('rival')
  await page.locator('form .primary').click()
  await expect(page.locator('.judging')).toBeVisible()
  await expect.poll(level).toBeGreaterThan(.05)
  await page.getByRole('button',{name:'Mute sounds'}).click()
  await expect.poll(level).toBeLessThan(.001)
  await page.getByRole('button',{name:'Enable sounds'}).click()
  await expect.poll(level).toBeGreaterThan(.05)
  await expect(page.locator('.verdict')).toHaveCount(2,{timeout:13000})
  expect(await page.evaluate(()=>window.tracks.length)).toBe(1)
  expect(await level()).toBeGreaterThan(.05)
  expect(await level()).toBeLessThan(.1)
  release()
  await page.waitForFunction(()=>window.tracks.length===2 && window.tracks.every(t=>!t.ended && t.nextNode.gain.value>.01))
  await expect.poll(()=>page.evaluate(()=>window.tracks[0].ended)).toBe(true)
  await expect.poll(level).toBeGreaterThan(.18)
})
test('a muted rival launch plays battle music on enable and switches back to solo on replay',async({page})=>{
  const level=await monitorAudio(page)
  await mock(page)
  await page.getByRole('button',{name:'Mute sounds'}).click()
  await page.getByText('+ Add a rival').click()
  await page.locator('#rival').fill('rival')
  await page.locator('form .primary').click()
  await expect(page.locator('.verdict')).toHaveCount(2,{timeout:13000})
  expect(await level()).toBe(0)
  await page.getByRole('button',{name:'Enable sounds'}).click()
  await expect.poll(()=>page.evaluate(()=>Math.round(window.tracks.at(-1).buffer.duration))).toBe(16)
  await expect.poll(level).toBeGreaterThan(.1)
  await page.keyboard.press('Escape')
  await expect.poll(()=>page.evaluate(()=>window.tracks.find(t=>Math.round(t.buffer.duration)===16)?.ended)).toBe(true)
  await expect.poll(level).toBeGreaterThan(.05)
  expect(await level()).toBeLessThan(.11)
  await page.locator('#player').fill('mock_user')
  await page.locator('form .primary').click()
  await expect(page.locator('h2')).toHaveText('Submissions')
  await expect.poll(level).toBeGreaterThan(.1)
  expect(await page.evaluate(()=>window.tracks.slice(-2).map(t=>Math.round(t.buffer.duration)))).toEqual([16,20])
})
test('music loops across cards, respects pause and mute, and transitions to scorecard music',async({page})=>{
  const level=await monitorAudio(page)
  await page.emulateMedia({reducedMotion:'reduce'})
  await mock(page)
  await expect.poll(level).toBeGreaterThan(.05)
  expect(await level()).toBeLessThan(.11)
  await page.getByRole('button',{name:'Mute sounds'}).click()
  await expect.poll(level).toBeLessThan(.001)
  await page.getByRole('button',{name:'Enable sounds'}).click()
  await expect.poll(level).toBeGreaterThan(.05)
  await page.locator('form .primary').click()
  await expect(page.locator('h2')).toHaveText('Submissions')
  const count = ()=>page.evaluate(()=>window.cues.length)
  await expect.poll(count).toBe(1)
  await expect.poll(level).toBeGreaterThan(.1)
  await page.keyboard.press('Space')
  await expect.poll(level).toBeLessThan(.001)
  await page.keyboard.press('Space')
  await expect.poll(level).toBeGreaterThan(.1)
  await page.getByRole('button',{name:'Mute sounds'}).click()
  await page.locator('.verdict').click()
  await expect(page.locator('h2')).toHaveText('Solved')
  expect(await count()).toBe(1)
  await expect.poll(level).toBeLessThan(.001)
  await page.getByRole('button',{name:'Enable sounds'}).click()
  await page.locator('.verdict').click()
  await expect.poll(count).toBe(2)
  await expect.poll(level).toBeGreaterThan(.1)
  expect(await page.evaluate(()=>window.tracks.filter(t=>!t.ended).length)).toBe(1)
  for(let i=0;i<7;i++) await page.keyboard.press('ArrowRight')
  await expect(page.locator('canvas')).toBeVisible()
  await checkScoreMusic(page,level)
  await page.getByRole('button',{name:'Mute sounds'}).click()
  await expect.poll(level).toBeLessThan(.001)
  await page.getByRole('button',{name:'Enable sounds'}).click()
  await expect.poll(level).toBeGreaterThan(.12)
  expect(await page.evaluate(()=>window.cues.at(-1)[1])).toBe(1)
  await page.locator('canvas').click()
  await expect(page.getByText('Save scorecard ↓')).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect.poll(level).toBeGreaterThan(.18)
  await expect.poll(()=>page.evaluate(()=>window.tracks.at(-2).ended)).toBe(true)
})
