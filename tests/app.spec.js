import { test, expect } from '@playwright/test'

test('loads the recap', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Your year in wrong answers.')).toBeVisible()
})
async function mock(page) {
  await page.route('https://codeforces.com/api/**',route=>{
    const time = new Date(2026,5,1).getTime()/1000
    const problem = {contestId:17,index:'A',name:'Sample',tags:['dp'],rating:1800}
    const result = route.request().url().includes('user.status') ?
      ['TIME_LIMIT_EXCEEDED','OK'].map((verdict,i)=>({verdict,problem,creationTimeSeconds:time+i*864000})) : []
    return route.fulfill({json:{status:'OK',result},headers:{'Access-Control-Allow-Origin':'*'}})
  })
  await page.goto('/')
  await page.locator('#player').fill('mock_user')
}
test('solo cards and refresh',async({page})=>{
  await mock(page)
  await page.getByText('Get my Wrapped',{exact:false}).click()
  await expect(page.getByText(/No rated contests/)).toBeVisible()
  for(const title of ['Submissions','Solved','Villain','Time limit exceeded','Peak hour','Disappearance','Comfort food','Biggest kill','Prophecy']){
    await expect(page.locator('h2')).toHaveText(title)
    await page.keyboard.press('ArrowRight')
  }
  expect(page.url()).not.toContain('mock_user')
  await page.reload()
  await expect(page.locator('#player')).toHaveValue('')
})
