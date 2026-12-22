/**
 * Private, cross-session bookmarks: Claude Code's side of Pi's extensions/park.ts.
 * Both read and write the same files, so keep the format in step with it.
 * Only submitting a discussion draft involves the model.
 */
import type { CommandRunResult, EngineInterface, Register } from 'claude-code'

interface Bookmark {
  text: string
  createdAt: string
  cwd: string
  sessionId: string
  sessionName?: string
}

interface Entry {
  file: string
  bookmark: Bookmark
}

/** What the browser pane shows: the list, or one bookmark's actions or drop confirmation. */
interface Browser {
  directory: string
  history: boolean
  entries: Entry[]
  selected?: Entry
  isViewing: boolean
  isConfirmingDrop: boolean
}

const PANE = 'park'
const openSuffix = '.open.json'
const resolvedSuffix = '.resolved.json'

// The pane's state lives in the module: a reload drops it, and the pane then asks for /park again.
let browser: Browser | undefined

/** Resolve the local data directory, ignoring relative XDG paths. */
async function bookmarkDirectory($: EngineInterface): Promise<string> {
  const dataHome = await $.env.get('XDG_DATA_HOME')
  if (dataHome && dataHome.startsWith('/')) return `${dataHome}/pi/park`
  const home = await $.env.get('HOME')
  if (!home) throw new Error('HOME is not set.')
  return `${home}/.local/share/pi/park`
}

/**
 * Publish a complete bookmark atomically. One file per entry avoids cross-session lost writes.
 * `$.fs` takes no file modes: `$.fs.write` creates the file and any missing folders itself.
 */
async function saveBookmark($: EngineInterface, directory: string, bookmark: Bookmark): Promise<void> {
  const name = `${directory}/${crypto.randomUUID()}`
  const pending = `${name}.tmp`
  try {
    await $.fs.write(pending, `${JSON.stringify(bookmark, null, 2)}\n`)
    await $.fs.rename(pending, `${name}${openSuffix}`)
  } finally {
    if (await $.fs.exists(pending)) await $.fs.remove(pending)
  }
}

/** Recognize missing files without hiding other filesystem errors. `$.fs` ends their message with the errno. */
function isMissing(error: unknown): boolean {
  return error instanceof Error && / failed: ENOENT$/.test(error.message)
}

/** Read the requested set, newest first. An entry may move or disappear in another session. */
async function readBookmarks($: EngineInterface, directory: string, suffix: string): Promise<Entry[]> {
  const files = await $.fs.list(directory).catch((error: unknown) => {
    if (isMissing(error)) return []
    throw error
  })
  const entries: Entry[] = []
  for (const file of files) {
    if (file.kind !== 'file' || !file.name.endsWith(suffix)) continue
    let content: string
    try {
      content = await $.fs.read(`${directory}/${file.name}`)
    } catch (error) {
      if (isMissing(error)) continue
      throw error
    }
    const bookmark: Partial<Bookmark> | null = JSON.parse(content)
    if (
      !bookmark ||
      typeof bookmark.text !== 'string' ||
      typeof bookmark.createdAt !== 'string' ||
      typeof bookmark.cwd !== 'string' ||
      typeof bookmark.sessionId !== 'string' ||
      (bookmark.sessionName !== undefined && typeof bookmark.sessionName !== 'string')
    ) {
      throw new Error(`Invalid bookmark file: ${file.name}`)
    }
    entries.push({ file: file.name, bookmark: bookmark as Bookmark })
  }
  return entries.sort((a, b) => b.bookmark.createdAt.localeCompare(a.bookmark.createdAt))
}

/** Strip terminal control characters without altering the on-disk text. */
function displayText(text: string): string {
  return text.replace(/\t/g, '    ').replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g, '')
}

/** The list row for a bookmark: its position, its directory's name and the start of its text. */
function label(entry: Entry, index: number): string {
  const { cwd, text } = entry.bookmark
  const preview = displayText(text).replace(/\s+/g, ' ').slice(0, 100)
  return `${index + 1}. [${displayText(cwd.slice(cwd.lastIndexOf('/') + 1))}] ${preview}`
}

/** The full bookmark as View shows it and Discuss quotes it. */
function details(bookmark: Bookmark): string {
  const session = bookmark.sessionName || bookmark.sessionId
  return displayText(`${bookmark.text}\n\nParked: ${bookmark.createdAt}\nFrom: ${bookmark.cwd}\nSession: ${session}`)
}

/** Message text for an error of any type. */
function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}

/** Load one set into the browser pane and open it. Nothing here runs a model turn. */
async function browseBookmarks($: EngineInterface, directory: string, history: boolean): Promise<CommandRunResult> {
  let suffix = openSuffix
  let title = 'Parked bookmarks'
  if (history) {
    suffix = resolvedSuffix
    title = 'Resolved bookmarks'
  }
  const entries = await readBookmarks($, directory, suffix)
  if (entries.length === 0) return { text: `No ${title.toLowerCase()}.`, isTextDisplayOnly: true }

  browser = { directory, history, entries, isViewing: false, isConfirmingDrop: false }
  $.ui.invalidate('ui.render')
  const opened = await $.ui.open({ id: PANE, title, focus: true, closeOnEscape: true })
  if (!opened.isPlaced) {
    await $.ui.close({ id: PANE })
    throw new Error(`Browsing bookmarks needs a surface that shows panes (${opened.reason}).`)
  }
  return {}
}

/** Change what the pane shows and draw it again. */
function show($: EngineInterface, change: Partial<Browser>): void {
  if (!browser) return
  browser = { ...browser, ...change }
  $.ui.invalidate('ui.render')
}

/** Run a pane action, then close the pane. A press has no output row, so a failure goes to a toast. */
async function finish($: EngineInterface, action: () => Promise<void>): Promise<void> {
  try {
    await $.ui.close({ id: PANE })
    await action()
  } catch (error) {
    $.ui.toast(`park: ${errorMessage(error)}`)
  }
}

/** Register /park for literal capture, browsing, and resolved history. */
export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // The park skill keeps the name in the menu and refuses this registration, but typing
    // /park still reaches the command.run hook below, which answers for it.
    await $.command
      .register({
        name: 'park',
        description: 'Save a bookmark, browse parked bookmarks, or view --history',
        argumentHint: '[text | --history]',
      })
      .catch((error: unknown) => $.ui.log(`${error}`, { to: 'debug' }))
    return next(e)
  })

  on('command.run', { command: 'park' }, async ($, e) => {
    const directory = await bookmarkDirectory($)
    const text = e.args.trim()
    if (!text || text === '--history') return browseBookmarks($, directory, text === '--history')

    await saveBookmark($, directory, {
      text,
      createdAt: new Date().toISOString(),
      cwd: await $.session.cwd(),
      sessionId: await $.session.id(),
    })
    return { text: 'Parked. Use /park to find it later.', isTextDisplayOnly: true }
  }).catch(($, e, next) => ({ text: `park: ${next.error.message ?? next.error.kind}`, isTextDisplayOnly: true }))

  on('ui.render', { component: 'Pane', requestId: PANE }, ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    if (!browser) return <Text dimColor>Run /park to browse bookmarks.</Text>
    const { directory, entries, history, selected, isViewing, isConfirmingDrop } = browser

    if (!selected) {
      return (
        <Box flexDirection="column">
          {entries.map((entry, index) => (
            <Button key={entry.file} label={label(entry, index)} onPress={() => show($, { selected: entry })} />
          ))}
        </Box>
      )
    }

    const { bookmark, file } = selected
    const path = `${directory}/${file}`
    if (isConfirmingDrop) {
      return (
        <Box flexDirection="column">
          <Text>Drop this bookmark?</Text>
          <Text dimColor>This permanently removes it.</Text>
          <Box flexDirection="row" gap={1}>
            <Button
              key="confirm-drop"
              label="Drop"
              onPress={() =>
                finish($, async () => {
                  await $.fs.remove(path)
                  $.ui.toast('Bookmark dropped.')
                })
              }
            />
            <Button key="cancel-drop" label="Cancel" onPress={() => show($, { isConfirmingDrop: false })} />
          </Box>
        </Box>
      )
    }

    const index = entries.indexOf(selected)
    return (
      <Box flexDirection="column">
        <Text bold>{label(selected, index)}</Text>
        {isViewing && <Text>{details(bookmark)}</Text>}
        <Box flexDirection="row" gap={1}>
          <Button key="view" label="View" onPress={() => show($, { isViewing: true })} />
          <Button
            key="discuss"
            label="Discuss"
            onPress={() =>
              finish($, async () => {
                const draft = `I'd like to discuss this parked bookmark. Don't make changes yet.\n\n${details(bookmark)}`
                const filled = await $.prompt.fill({ text: draft })
                if (!filled.isFilled) throw new Error("Couldn't put the bookmark in the prompt.")
              })
            }
          />
          {!history && (
            <Button
              key="resolve"
              label="Resolve"
              onPress={() =>
                finish($, async () => {
                  await $.fs.rename(path, `${directory}/${file.slice(0, -openSuffix.length)}${resolvedSuffix}`)
                  $.ui.toast('Bookmark resolved. Find it with /park --history.')
                })
              }
            />
          )}
          <Button key="drop" label="Drop" onPress={() => show($, { isConfirmingDrop: true })} />
          <Button key="back" label="Back" onPress={() => show($, { selected: undefined, isViewing: false })} />
        </Box>
      </Box>
    )
  })
}
