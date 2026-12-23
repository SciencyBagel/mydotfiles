/**
 * Claude Code's side of Pi's extensions/agent-settings.ts. Both change the same
 * state files, so keep the file format and replies in step with it.
 */
import type { CommandRunResult, EngineInterface, Register } from 'claude-code'

const postTaskReview = {
  id: 'post-task-review',
  label: 'Post-task review',
  description: 'Ask a subagent to review substantial changes before wrapping up.',
  marker: 'post-task-review-on',
  markedValue: 'on',
} as const
const settings = [postTaskReview] as const

type Setting = (typeof settings)[number]
type Value = 'on' | 'off'
const values: readonly Value[] = ['on', 'off']

/**
 * A setting with modes rather than on/off, stored as one word in a file named
 * after its id instead of a marker. AGENTS.md defines what each mode allows.
 */
interface ModeSetting {
  id: string
  label: string
  description: string
  modes: readonly string[]
  defaultMode: string
}

const autocommit: ModeSetting = {
  id: 'autocommit',
  label: 'Autocommit',
  description: 'off: never commit. commit: commit finished, checked work. push: also push it. Commits nothing now.',
  modes: ['off', 'commit', 'push'],
  defaultMode: 'commit',
}
const autodocs: ModeSetting = {
  id: 'autodocs',
  label: 'Autodocs',
  description:
    'strict: no doc changes. isolated: own docs in .agent-docs/. fix: also correct wrong docs. full: no limits.',
  modes: ['strict', 'isolated', 'fix', 'full'],
  defaultMode: 'fix',
}
const modeSettings = [autocommit, autodocs] as const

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

/** Read the saved mode, or the default when none is saved. Unknown text is returned as-is so it shows up. */
async function readMode($: EngineInterface, setting: ModeSetting): Promise<string> {
  const file = `${await stateDirectory($)}/${setting.id}`
  if (!(await $.fs.exists(file))) return setting.defaultMode
  return (await $.fs.read(file)).trim()
}

/** Save a mode. */
async function writeMode($: EngineInterface, setting: ModeSetting, mode: string): Promise<void> {
  await $.fs.write(`${await stateDirectory($)}/${setting.id}`, `${mode}\n`)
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

/** Describe a mode setting's command for the typeahead. */
function modeDescription(setting: ModeSetting): string {
  return `Show ${setting.label.toLowerCase()} or set it to ${setting.modes.join(', ')}`
}

/** Set or show a mode, as `/<setting> [mode|status]` asks. */
async function runMode($: EngineInterface, setting: ModeSetting, args: string): Promise<CommandRunResult> {
  const action = args.trim()
  try {
    if (setting.modes.includes(action)) {
      await writeMode($, setting, action)
    } else if (action !== '' && action !== 'status') {
      return { text: `Usage: /${setting.id} [${setting.modes.join('|')}|status]` }
    }
    return { text: `${setting.label}: ${await readMode($, setting)}` }
  } catch (error) {
    return { text: `Could not set ${setting.label}: ${error}` }
  }
}

/** Save a value chosen in the panel. */
async function saveChoice($: EngineInterface, id: string, value: string): Promise<void> {
  const modeSetting = modeSettings.find(item => item.id === id)
  if (modeSetting) {
    if (modeSetting.modes.includes(value)) await writeMode($, modeSetting, value)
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

/** Register the settings panel and direct commands for each setting. */
export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'agent-settings',
      description: 'Configure autocommit, autodocs, and post-task review',
    })
    await $.command.register({
      name: 'post-task-review',
      description: toggleDescription(postTaskReview),
      argumentHint: '[on|off|status]',
    })
    for (const setting of modeSettings) {
      await $.command.register({
        name: setting.id,
        description: modeDescription(setting),
        argumentHint: `[${setting.modes.join('|')}|status]`,
      })
    }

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

  on('command.run', { command: 'post-task-review' }, ($, e) => runToggle($, postTaskReview, e.args))
  for (const setting of modeSettings) {
    on('command.run', { command: setting.id }, ($, e) => runMode($, setting, e.args))
  }

  // Every draw reads the files again, so changes made elsewhere show up on the next press or reopen.
  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const modeRow = async (setting: ModeSetting) => ({
      id: setting.id,
      label: setting.label,
      description: setting.description,
      currentValue: await readMode($, setting),
      values: setting.modes,
    })
    const rows = [
      await modeRow(autocommit),
      {
        id: postTaskReview.id,
        label: postTaskReview.label,
        description: postTaskReview.description,
        currentValue: await readValue($, postTaskReview),
        values,
      },
      await modeRow(autodocs),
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
