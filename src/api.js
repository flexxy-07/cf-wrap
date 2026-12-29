import { summarize } from './stats.js'

export function validate(handles) {
  for (const handle of handles) {
    if (!/^[A-Za-z0-9_.-]{3,24}$/.test(handle))
      throw new Error('Use 3–24 letters, digits, dots, underscores or hyphens per handle.')
  }
  if (handles[1]?.toLowerCase() === handles[0].toLowerCase())
    throw new Error('Choose a different handle for your rival.')
}

const unavailable = 'Codeforces is unavailable or your browser blocked the request. Try again later.'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

export function createLoader(request = fetch, wait = sleep) {
  let ready = Promise.resolve()
  function call(method, handle, extra, {signal}) {
    let sent = false
    const result = ready.then(async () => {
      signal?.throwIfAborted()
      sent = true
      let data
      try {
        const response = await request('https://codeforces.com/api/user.' + method + '?handle=' + handle + extra,
          { credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', signal:signal ? AbortSignal.any([signal,AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000) })
        data = await response.json()
      } catch {
        signal?.throwIfAborted()
        throw new Error(unavailable)
      }
      if (data?.status === 'OK' && Array.isArray(data.result)) return data.result
      if (/not found|invalid handle/i.test(data?.comment))
        throw new Error('Codeforces couldn’t find ' + handle + '. Check the spelling.')
      throw new Error(unavailable)
    })
    const cooldown = () => {
      if (!sent) return
      return wait(2100)
    }
    ready = result.then(cooldown, cooldown)
    return result
  }
  return async (handles, options = {}) => {
    validate(handles)
    const players = []
    for (const handle of handles) {
      const rows = []
      const count = 5000
      // Codeforces returns newest first. Stop after crossing the local January boundary.
      for (let from = 1; ; from += count) {
        const batch = await call('status', handle, '&from=' + from + '&count=' + count, options)
        rows.push(...batch)
        if (batch.length < count || batch.at(-1).creationTimeSeconds < new Date(2026,0,1)/1000) break
      }
      players.push(summarize(handle, rows, await call('rating', handle, '', options)))
    }
    return players
  }
}

export const load = createLoader()
