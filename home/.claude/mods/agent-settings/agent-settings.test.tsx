import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

// The skills and Pi's extension read these exact files, so the commands must keep this contract.
const STATE = '/home/test/.local/state/agents'

/** Stand in for the engine's environment and file system with an in-memory set of files. */
function useFiles(on: On, files: Map<string, string>): void {
  on('env.get', () => ({ value: '/home/test' }))
  on('fs.exists', (_, e) => ({ value: files.has(e.path) }))
  on('fs.read', (_, e) => ({ value: files.get(e.path) ?? '' }))
  on('fs.write', (_, e) => {
    files.set(e.path, e.text)
    return { value: undefined }
  })
  on('fs.remove', (_, e) => {
    files.delete(e.path)
    return { value: undefined }
  })
}

test('post-task review toggles its marker', async ($, on) => {
  const files = new Map<string, string>()
  useFiles(on, files)

  expect((await $.command.run({ command: 'post-task-review', args: 'status' })).text).toBe('Post-task review: off')
  expect((await $.command.run({ command: 'post-task-review', args: '' })).text).toBe('Post-task review: on')
  expect(files.has(`${STATE}/post-task-review-on`)).toBe(true)
  expect((await $.command.run({ command: 'post-task-review', args: 'off' })).text).toBe('Post-task review: off')
  expect(files.has(`${STATE}/post-task-review-on`)).toBe(false)
})

test('autocommit reads and writes one word', async ($, on) => {
  const files = new Map<string, string>()
  useFiles(on, files)

  expect((await $.command.run({ command: 'autocommit', args: '' })).text).toBe('Autocommit: commit')
  expect((await $.command.run({ command: 'autocommit', args: 'push' })).text).toBe('Autocommit: push')
  expect(files.get(`${STATE}/autocommit`)).toBe('push\n')

  expect((await $.command.run({ command: 'autocommit', args: 'on' })).text).toBe(
    'Usage: /autocommit [off|commit|push|status]',
  )
  expect(files.get(`${STATE}/autocommit`)).toBe('push\n')
})

test('autodocs reads and writes one word', async ($, on) => {
  const files = new Map<string, string>()
  useFiles(on, files)

  expect((await $.command.run({ command: 'autodocs', args: '' })).text).toBe('Autodocs: fix')
  expect((await $.command.run({ command: 'autodocs', args: 'strict' })).text).toBe('Autodocs: strict')
  expect(files.get(`${STATE}/autodocs`)).toBe('strict\n')

  expect((await $.command.run({ command: 'autodocs', args: 'loose' })).text).toBe(
    'Usage: /autodocs [strict|isolated|fix|full|status]',
  )
  expect(files.get(`${STATE}/autodocs`)).toBe('strict\n')

  files.set(`${STATE}/autodocs`, 'odd\n')
  expect((await $.command.run({ command: 'autodocs', args: 'status' })).text).toBe('Autodocs: odd')
})
