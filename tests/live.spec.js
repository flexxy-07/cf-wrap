import { test, expect } from '@playwright/test'

test('public API permits browser reads', async ({ page }) => {
  test.skip(!process.env.CF_LIVE)
  await page.goto('/')
  page.on('console', msg => console.log(msg.text()))
  page.on('requestfailed', req => console.log(req.failure()))
  for (const method of ['status', 'rating']) {
    const result = await page.evaluate(async method => {
      const response = await fetch('https://codeforces.com/api/user.' + method +
        '?handle=tourist' + (method === 'status' ? '&from=1&count=1' : ''),
        {credentials:'omit', cache:'no-store'})
      return [response.status, (await response.json()).status]
    }, method)
    expect(result).toEqual([200,'OK'])
    if (method === 'status') await page.waitForTimeout(2100)
  }
})
