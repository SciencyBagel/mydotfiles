import { expect, mock, test } from 'claude-code/testing'

// Bookmarks are shared with Pi's extensions/park.ts and the park skill's save.sh,
// so these pin the on-disk format both directions. The file system is mocked.
const DIRECTORY = '/data/pi/park'

const PANE = {
  plugin: 'park',
  component: 'Pane',
  requestId: 'park',
  props: {
    title: 'Parked bookmarks',
    isFocused: true,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('a saved bookmark is the file Pi writes', async ($, on) => {
  const writes: { path: string; text: string }[] = []
  const renames: { from: string; to: string }[] = []
  mock.env(on, { XDG_DATA_HOME: '/data', HOME: '/home/someone' })
  on('session.cwd', () => ({ value: '/work/project' }))
  on('session.id', () => ({ value: 'session-1' }))
  on('fs.write', (_, e) => {
    writes.push({ path: e.path, text: e.text })
    return { value: undefined }
  })
  on('fs.rename', (_, e) => {
    renames.push({ from: e.from, to: e.to })
    return { value: undefined }
  })
  on('fs.exists', () => ({ value: false }))

  const ran = await $.command.run({ command: 'park', args: ' look into\n  the cache ' })

  expect(ran.text).toBe('Parked. Use /park to find it later.')
  expect(writes.length).toBe(1)
  const [write] = writes
  const [rename] = renames
  expect(write?.path).toMatch(new RegExp(`^${DIRECTORY}/[0-9a-f-]{36}\\.tmp$`))
  expect(rename).toEqual({ from: write?.path, to: write?.path.replace(/\.tmp$/, '.open.json') })
  const saved = JSON.parse(write?.text ?? '')
  expect(write?.text).toBe(`${JSON.stringify(saved, null, 2)}\n`)
  expect(Object.keys(saved)).toEqual(['text', 'createdAt', 'cwd', 'sessionId'])
  expect(saved).toEqual({
    text: 'look into\n  the cache',
    createdAt: new Date(saved.createdAt).toISOString(),
    cwd: '/work/project',
    sessionId: 'session-1',
  })
})

test('bookmarks Pi wrote are listed newest first and resolved as Pi does; an invalid one is an error', async ($, on) => {
  const files: Record<string, string> = {
    'a.open.json': `${JSON.stringify({ text: 'older', createdAt: '2026-01-01T00:00:00.000Z', cwd: '/work/one', sessionId: 's1' }, null, 2)}\n`,
    'b.open.json': `${JSON.stringify({ text: 'newer\tline\x1b[31m', createdAt: '2026-02-01T00:00:00.000Z', cwd: '/work/two', sessionId: 's2', sessionName: 'named' }, null, 2)}\n`,
    'c.resolved.json': 'not read for open bookmarks',
  }
  mock.env(on, { XDG_DATA_HOME: '/data' })
  on('fs.list', () => ({
    value: Object.keys(files).map(name => ({ name, kind: 'file', size: 1, mtimeMs: 1, isLink: false })),
  }))
  on('fs.read', (_, e) => ({ value: files[e.path.slice(DIRECTORY.length + 1)] ?? '' }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  const renames: { from: string; to: string }[] = []
  on('fs.rename', (_, e) => {
    renames.push({ from: e.from, to: e.to })
    return { value: undefined }
  })
  on('ui.close', () => ({ value: undefined }))

  await $.command.run({ command: 'park', args: '' })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ key: 'b.open.json' }))?.text).toBe('1. [two] newer line[31m')
    expect((await ui.find({ key: 'a.open.json' }))?.text).toBe('2. [one] older')
    await ui.unmount()
  }

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'b.open.json' })
  await ui.press({ key: 'resolve' })
  expect(renames).toEqual([{ from: `${DIRECTORY}/b.open.json`, to: `${DIRECTORY}/b.resolved.json` }])
  await ui.unmount()

  files['d.open.json'] = '{"text": "no other fields"}'
  const ran = await $.command.run({ command: 'park', args: '' })
  expect(ran.text).toBe('park: Invalid bookmark file: d.open.json')
})
