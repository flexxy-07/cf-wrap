import { test } from '@playwright/test'

test('public API permits browser reads', async ({ page }) => {
  test.skip(!process.env.CF_LIVE)
  await page.goto('/')
  page.on('console', msg => console.log(msg.text()))
  page.on('requestfailed', req => console.log(req.failure()))
  for (const method of ['status', 'rating']) {
    console.log(await page.evaluate(async method => {
      const response = await fetch('https://codeforces.com/api/user.' + method +
        '?handle=tourist' + (method === 'status' ? '&from=1&count=1' : ''),
        {credentials:'omit', cache:'no-store'})
      return [response.status, (await response.text()).slice(0,60)]
    }, method))
    if (method === 'status') await page.waitForTimeout(2100)
  }
})
