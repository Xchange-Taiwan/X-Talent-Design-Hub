// One browser-local prototype account for the three published X-Talent Sites
const sites = [
  'https://xtalent-mentor-742.bonny80.chatgpt.site',
  'https://xtalent-mentee-growth.bonny80.chatgpt.site',
  'https://xtalent-design-hub.bonny80.chatgpt.site'
]
const channel = 'xtalent-role-account-v1'
const sections = ['identity', 'mentor', 'mentee', 'learner']
const local = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)
const authority = local ? location.protocol+'//'+location.hostname+':48921' : sites[0]
let database, connection, lastRead
const pending = new Map()

function openStore() {
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open(channel, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('accounts')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch(error => { database = undefined; throw error })
  return database
}

async function transact(operation, patch, expectedId) {
  const db = await openStore()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('accounts', operation === 'read' ? 'readonly' : 'readwrite')
    const store = tx.objectStore('accounts')
    const read = store.get('active')
    let result, failure
    read.onsuccess = () => {
      const current = read.result ?? null
      result = current
      if (operation === 'read') return
      if (operation !== 'start' && expectedId && expectedId !== current?.id) {
        failure = new Error('此瀏覽器的帳號已變更')
        tx.abort()
        return
      }
      if (operation === 'clear') {
        store.delete('active')
        result = null
        return
      }
      const base = operation === 'start' || !current ? {id:crypto.randomUUID(),identity:{mentorReady:false,menteeReady:false}} : current
      result = {...base}
      for (const key of sections) {
        const value = patch?.[key]
        if (value && typeof value === 'object' && !Array.isArray(value))
          result[key] = {...base[key],...value}
      }
      store.put(result, 'active')
    }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(failure || tx.error || new Error('無法儲存原型帳號'))
  })
}

export function serveRoleAccounts() {
  if (location.origin !== authority || window.parent === window) return
  const allowed = origin => {
    if (sites.includes(origin)) return true
    if (!local || !/^https?:/.test(origin)) return false
    const url = new URL(origin)
    return url.hostname === location.hostname && url.protocol === location.protocol
  }
  window.addEventListener('message', async event => {
    const message = event.data
    if (event.source !== window.parent || !message || message.channel !== channel || !allowed(event.origin)) return
    if (!['read','save','start','clear'].includes(message.operation) || typeof message.requestId !== 'string') return
    try {
      const account = await transact(message.operation, message.patch, message.expectedId)
      event.source.postMessage({channel,requestId:message.requestId,account}, event.origin)
    } catch (error) {
      event.source.postMessage({channel,requestId:message.requestId,error:String(error.message || error)}, event.origin)
    }
  })
}

function hostFrame() {
  if (connection) return connection
  connection = new Promise((resolve,reject) => {
    const frame = document.createElement('iframe')
    frame.hidden = true
    frame.title = 'X-Talent 原型帳號'
    frame.setAttribute('aria-hidden','true')
    frame.src = authority+'/onboarding/role-account-host.html'
    const timeout = setTimeout(() => { frame.remove(); reject(new Error('無法連線至原型帳號')) }, 20000)
    frame.onload = () => { clearTimeout(timeout); resolve(frame) }
    frame.onerror = () => { clearTimeout(timeout); frame.remove(); reject(new Error('無法連線至原型帳號')) }
    document.body.append(frame)
  }).catch(error=>{connection=undefined;throw error})
  return connection
}

window.addEventListener('message', event => {
  const data = event.data
  if (event.origin !== authority || data?.channel !== channel) return
  const entry = pending.get(data.requestId)
  if (!entry || entry.source !== event.source) return
  pending.delete(data.requestId)
  clearTimeout(entry.timer)
  if (data.error) entry.reject(new Error(data.error))
  else entry.resolve(data.account)
})

// Editors may submit a whole profile read before another tab saved a different field
function changedFields(patch, previous) {
  if (!patch || !previous) return patch
  const changes = {}
  for (const section of sections) {
    if (!patch[section]) continue
    for (const [key,value] of Object.entries(patch[section])) {
      if (JSON.stringify(value) !== JSON.stringify(previous[section]?.[key])) {
        (changes[section] ??= {})[key] = value
      }
    }
  }
  return changes
}

async function request(operation, patch) {
  const lastReadId = lastRead?.id
  if (operation === 'save') patch = changedFields(patch,lastRead)
  let result
  if (location.origin === authority || (!local && !sites.includes(location.origin))) {
    result = await transact(operation,patch,lastReadId)
  } else {
    const frame = await hostFrame()
    result = await new Promise((resolve,reject) => {
      const requestId = crypto.randomUUID()
      const timer = setTimeout(() => {
        pending.delete(requestId)
        connection = undefined
        frame.remove()
        reject(new Error('原型帳號未回應'))
      }, 20000)
      pending.set(requestId,{source:frame.contentWindow,resolve,reject,timer})
      frame.contentWindow.postMessage({channel,requestId,operation,patch,expectedId:lastReadId},authority)
    })
  }
  lastRead = result ? structuredClone(result) : null
  return result
}

export const readRoleAccount = () => request('read')
export const saveRoleAccount = patch => request('save',patch)
export const startRoleAccount = patch => request('start',patch)
export const clearRoleAccount = () => request('clear')
