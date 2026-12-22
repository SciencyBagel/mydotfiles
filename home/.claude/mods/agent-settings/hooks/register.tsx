/**
 * Claude Code's side of Pi's extensions/agent-settings.ts. Both, and the portable
 * autocommit, autodocs and post-task-review skills, change the same state files,
 * so keep the file format and replies in step with them.
 */
import type { CommandRunResult, EngineInterface, Register } from 'claude-code'

const autocommit = {
  id: 'autocommit',
  label: 'Autocommit',
  description: 'Commit finished, checked work. Does not commit anything now.',
  marker: 'autocommit-off',
  markedValue: 'off',
} as const
const postTaskReview = {
  id: 'post-task-review',
  label: 'Post-task review',
  description: 'Ask a subagent to review substantial changes before wrapping up.',
  marker: 'post-task-review-on',
  markedValue: 'on',
} as const
const settings = [autocommit, postTaskReview] as const

type Setting = (typeof settings)[number]
type Value = 'on' | 'off'
const values: readonly Value[] = ['on', 'off']

// Autodocs has modes rather than on/off, so it is stored as a word in a file
// instead of a marker. AGENTS.md defines what each mode allows.
const autodocsModes = ['strict', 'isolated', 'fix', 'full'] as const
type AutodocsMode = (typeof autodocsModes)[number]
const defaultAutodocsMode: AutodocsMode = 'fix'
const autodocsLabel = 'Autodocs'
const autodocsDescription =
  'strict: no doc changes. isolated: own docs in .agent-docs/. fix: also correct wrong docs. full: no limits.'

const PANE = 'agent-settings'

/** Resolve the shared state directory under the person's home. */
async function stateDirectory($: EngineInterface): Promise<string> {
  const home = await $.env.get('HOME')
  if (!home) throw new Error('HOME is not set.')
  return `${home}/.local/state/agents`
}

/** Return the opposite state for a toggle. */
function opposite(value: Value): Value {
  if (value === 'on') return 'off'
  return 'on'
}

/** Read the current state, including changes made outside Claude Code. */
async function readValue($: EngineInterface, setting: Setting): Promise<Value> {
  if (await $.fs.exists(`${await stateDirectory($)}/${setting.marker}`)) {
    return setting.markedValue
  }
  return opposite(setting.markedValue)
}

/** Set the requested state without running the behavior it controls. */
async function writeValue($: EngineInterface, setting: Setting, value: Value): Promise<void> {
  const marker = `${await stateDirectory($)}/${setting.marker}`
  if (value === setting.markedValue) {
    // `$.fs.write` creates the state directory when it is missing.
    await $.fs.write(marker, '')
  } else if (await $.fs.exists(marker)) {
    await $.fs.remove(marker)
  }
}

/** Return whether a string names an autodocs mode. */
function isAutodocsMode(value: string): value is AutodocsMode {
  return (autodocsModes as readonly string[]).includes(value)
}

/** Read the saved autodocs mode, or the default when none is saved. Unknown text is returned as-is so it shows up. */
async function readAutodocsMode($: EngineInterface): Promise<string> {
  const file = `${await stateDirectory($)}/autodocs`
  if (!(await $.fs.exists(file))) return defaultAutodocsMode
  return (await $.fs.read(file)).trim()
}

/** Save an autodocs mode. */
async function writeAutodocsMode($: EngineInterface, mode: AutodocsMode): Promise<void> {
  await $.fs.write(`${await stateDirectory($)}/autodocs`, `${mode}\n`)
}

/** Describe a toggle's command for the typeahead. */
function toggleDescription(setting: Setting): string {
  return `Toggle ${setting.label.toLowerCase()} or specify on, off, or status`
}

/** Set or show a toggle, as `/<setting> [on|off|status]` asks. */
async function runToggle($: EngineInterface, setting: Setting, args: string): Promise<CommandRunResult> {
  const action = args.trim()
  try {
    if (action === 'on' || action === 'off') {
      await writeValue($, setting, action)
    } else if (action === '') {
      await writeValue($, setting, opposite(await readValue($, setting)))
    } else if (action !== 'status') {
      return { text: `Usage: /${setting.id} [on|off|status]` }
    }
    return { text: `${setting.label}: ${await readValue($, setting)}` }
  } catch (error) {
    // A hook that throws is skipped, which would hide the failure from the person.
    return { text: `Could not set ${setting.label}: ${error}` }
  }
}

/** Set or show the autodocs mode, as `/autodocs [mode|status]` asks. */
async function runAutodocs($: EngineInterface, args: string): Promise<CommandRunResult> {
  const action = args.trim()
  try {
    if (isAutodocsMode(action)) {
      await writeAutodocsMode($, action)
    } else if (action !== '' && action !== 'status') {
      return { text: `Usage: /autodocs [${autodocsModes.join('|')}|status]` }
    }
    return { text: `${autodocsLabel}: ${await readAutodocsMode($)}` }
  } catch (error) {
    return { text: `Could not set ${autodocsLabel}: ${error}` }
  }
}

/** Save a value chosen in the panel. */
async function saveChoice($: EngineInterface, id: string, value: string): Promise<void> {
  if (id === 'autodocs') {
    if (isAutodocsMode(value)) await writeAutodocsMode($, value)
    return
  }
  const setting = settings.find(item => item.id === id)
  if (!setting || (value !== 'on' && value !== 'off')) return
  await writeValue($, setting, value)
}

/** Save a value chosen in the panel, then redraw the panel from the files. */
async function choose($: EngineInterface, row: { id: string; label: string }, value: string): Promise<void> {
  try {
    await saveChoice($, row.id, value)
  } catch (error) {
    $.ui.toast(`Could not set ${row.label}: ${error}`)
  }
  // Redraw even after a failure, so the panel shows what the files hold.
  $.ui.invalidate('ui.render')
}

/** Note a refused command registration in the debug log; the command still runs through its hook. */
function logRefusal($: EngineInterface): (error: unknown) => void {
  return error => $.ui.log(`${error}`, { to: 'debug' })
}

/** Register the settings panel and direct commands for each setting. */
export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'agent-settings',
      description: 'Configure autocommit, autodocs, and post-task review',
    })
    // A skill of the same name keeps the name in the menu and refuses these registrations,
    // but typing the command still reaches the command.run hooks below, which answer for it.
    await $.command
      .register({ name: 'autocommit', description: toggleDescription(autocommit), argumentHint: '[on|off|status]' })
      .catch(logRefusal($))
    await $.command
      .register({
        name: 'post-task-review',
        description: toggleDescription(postTaskReview),
        argumentHint: '[on|off|status]',
      })
      .catch(logRefusal($))
    await $.command
      .register({
        name: 'autodocs',
        description: `Show autodocs or set it to ${autodocsModes.join(', ')}`,
        argumentHint: `[${autodocsModes.join('|')}|status]`,
      })
      .catch(logRefusal($))

    return next(e)
  })

  on('command.run', { command: 'agent-settings' }, async $ => {
    const opened = await $.ui.open({ id: PANE, title: 'Agent settings', focus: true, closeOnEscape: true })
    if (!opened.isPlaced) {
      // A pane with no surface to draw it would wait open; the commands work anywhere.
      await $.ui.close({ id: PANE })
      return { text: `Use /autocommit, /autodocs, or /post-task-review here (${opened.reason}).` }
    }
    return {}
  })

  on('command.run', { command: 'autocommit' }, ($, e) => runToggle($, autocommit, e.args))
  on('command.run', { command: 'post-task-review' }, ($, e) => runToggle($, postTaskReview, e.args))

  on('command.run', { command: 'autodocs' }, ($, e) => runAutodocs($, e.args))

  // Every draw reads the files again, so changes made elsewhere show up on the next press or reopen.
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const rows = [
      ...(await Promise.all(
        settings.map(async setting => ({
          id: setting.id,
          label: setting.label,
          description: setting.description,
          currentValue: await readValue($, setting),
          values,
        })),
      )),
      {
        id: 'autodocs',
        label: autodocsLabel,
        description: autodocsDescription,
        currentValue: await readAutodocsMode($),
        values: autodocsModes,
      },
    ]

    return (
      <Box flexDirection="column" gap={1}>
        {rows.map(row => (
          <Box key={row.id} flexDirection="column">
            <Text bold>
              {row.label}: {row.currentValue}
            </Text>
            <Text dimColor>{row.description}</Text>
            <Box flexDirection="row" gap={1}>
              {row.values.map(value => (
                <Button
                  key={`${row.id}-${value}`}
                  dimColor={value !== row.currentValue}
                  onPress={() => choose($, row, value)}
                >
                  {value}
                </Button>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
    )
  })
}
