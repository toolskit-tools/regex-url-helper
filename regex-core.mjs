export const HTTP_STATUS_CODES = [
  { code: 200, name: 'OK', group: '2xx Success', note: 'Request succeeded and response body carries the requested resource.' },
  { code: 201, name: 'Created', group: '2xx Success', note: 'New resource created (common after POST/PUT API calls).' },
  { code: 204, name: 'No Content', group: '2xx Success', note: 'Succeeded with intentionally empty response body.' },
  { code: 301, name: 'Moved Permanently', group: '3xx Redirect', note: 'Permanent canonical redirect; transfers SEO link signals.' },
  { code: 302, name: 'Found', group: '3xx Redirect', note: 'Temporary redirect; keeps original URL indexed.' },
  { code: 304, name: 'Not Modified', group: '3xx Redirect', note: 'Client cache is still fresh via ETag or If-Modified-Since.' },
  { code: 307, name: 'Temporary Redirect', group: '3xx Redirect', note: 'Temporary redirect preserving exact HTTP method and body.' },
  { code: 308, name: 'Permanent Redirect', group: '3xx Redirect', note: 'Permanent redirect preserving exact HTTP method and body.' },
  { code: 400, name: 'Bad Request', group: '4xx Client Error', note: 'Malformed syntax, invalid JSON payload, or missing parameter.' },
  { code: 401, name: 'Unauthorized', group: '4xx Client Error', note: 'Authentication credentials missing or expired.' },
  { code: 403, name: 'Forbidden', group: '4xx Client Error', note: 'Authenticated or anonymous caller lacks permission.' },
  { code: 404, name: 'Not Found', group: '4xx Client Error', note: 'Target route or resource does not exist.' },
  { code: 405, name: 'Method Not Allowed', group: '4xx Client Error', note: 'Endpoint rejects this HTTP verb (e.g. GET instead of POST).' },
  { code: 409, name: 'Conflict', group: '4xx Client Error', note: 'State conflict such as duplicate unique key or version mismatch.' },
  { code: 422, name: 'Unprocessable Content', group: '4xx Client Error', note: 'Syntax valid, but domain validation failed.' },
  { code: 429, name: 'Too Many Requests', group: '4xx Client Error', note: 'Rate limit exceeded; check Retry-After header.' },
  { code: 500, name: 'Internal Server Error', group: '5xx Server Error', note: 'Unhandled exception on the origin server.' },
  { code: 502, name: 'Bad Gateway', group: '5xx Server Error', note: 'Reverse proxy received an invalid response from upstream.' },
  { code: 503, name: 'Service Unavailable', group: '5xx Server Error', note: 'Temporary overload or planned maintenance window.' },
  { code: 504, name: 'Gateway Timeout', group: '5xx Server Error', note: 'Upstream server failed to answer within proxy timeout.' }
]

export function runRegexTest(pattern, flags, text) {
  if (!pattern) return { ok: true, matches: [], count: 0, truncated: false }
  const cleanFlags = [...new Set(String(flags || '').replace(/[^dgimsuvy]/g, ''))].join('')
  let re
  try {
    re = new RegExp(pattern, cleanFlags)
  } catch (err) {
    return { ok: false, error: err.message, matches: [], count: 0, truncated: false }
  }

  const matches = []
  let truncated = false
  if (cleanFlags.includes('g') || cleanFlags.includes('y')) {
    let m
    while ((m = re.exec(text)) !== null) {
      matches.push({
        match: m[0],
        index: m.index,
        groups: m.slice(1)
      })
      if (m[0].length === 0) re.lastIndex += 1
      if (matches.length >= 200) {
        truncated = true
        break
      }
    }
  } else {
    const m = re.exec(text)
    if (m) {
      matches.push({
        match: m[0],
        index: m.index,
        groups: m.slice(1)
      })
    }
  }

  return { ok: true, matches, count: matches.length, truncated, flags: cleanFlags }
}

export function parseUrlComponents(rawUrl) {
  const trimmed = String(rawUrl || '').trim()
  if (!trimmed) return { ok: false, error: 'Enter a full URL including protocol (e.g. https://...).' }
  try {
    const u = new URL(trimmed)
    const params = []
    for (const [k, v] of u.searchParams.entries()) {
      params.push({ key: k, value: v, encoded: `${encodeURIComponent(k)}=${encodeURIComponent(v)}` })
    }
    return {
      ok: true,
      origin: u.origin,
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || '(default)',
      pathname: u.pathname,
      search: u.search || '(none)',
      hash: u.hash || '(none)',
      params,
      encodedFull: encodeURIComponent(trimmed)
    }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

export function lookupHttpStatus(query) {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return HTTP_STATUS_CODES
  return HTTP_STATUS_CODES.filter(
    item =>
      String(item.code).includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q) ||
      item.note.toLowerCase().includes(q)
  )
}
