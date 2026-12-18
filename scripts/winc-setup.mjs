#!/usr/bin/env node
/**
 * Merge the Winc settings this starter needs into the user-level Winc config.
 *
 * Usage:
 *   node scripts/winc-setup.mjs            # apply
 *   node scripts/winc-setup.mjs --dry-run  # only print what would change
 *
 * The config path defaults to the macOS location and can be overridden with
 * the WINC_CONFIG environment variable.
 */
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const dryRun = process.argv.includes('--dry-run')
const configPath = process.env.WINC_CONFIG ?? join(homedir(), 'Library', 'Application Support', 'winc', 'config.json')

/** Settings this starter wants in the user config, as [path, value] pairs. */
const desired = [
  [['format', 'onSave'], true],
  [['lsp', 'enabled'], true],
  [['lsp', 'commands', 'javascript'], 'oxlint --lsp'],
  [['lsp', 'commands', 'typescript'], 'tsrs --lsp --stdio'],
  [['lsp', 'commands', 'tsx'], 'tsrs --lsp --stdio'],
]

function get(obj, path) {
  return path.reduce((value, key) => (value && typeof value === 'object' ? value[key] : undefined), obj)
}

function set(obj, path, value) {
  let target = obj
  for (const key of path.slice(0, -1)) {
    if (typeof target[key] !== 'object' || target[key] === null) target[key] = {}
    target = target[key]
  }
  target[path.at(-1)] = value
}

let config = {}
if (existsSync(configPath)) {
  config = JSON.parse(readFileSync(configPath, 'utf8'))
} else {
  console.log(`No config at ${configPath}; it will be created.`)
}

const changes = []
for (const [path, value] of desired) {
  const current = get(config, path)
  if (current !== value) changes.push([path, current, value])
}

if (changes.length === 0) {
  console.log('Winc config is already up to date.')
  process.exit(0)
}

for (const [path, current, value] of changes) {
  console.log(`${path.join('.')}: ${JSON.stringify(current)} -> ${JSON.stringify(value)}`)
}

if (dryRun) {
  console.log('Dry run; nothing written.')
  process.exit(0)
}

for (const [path, , value] of changes) set(config, path, value)

if (existsSync(configPath)) copyFileSync(configPath, `${configPath}.bak`)
writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`)
console.log(`Updated ${configPath}${existsSync(`${configPath}.bak`) ? ' (backup: config.json.bak)' : ''}`)
console.log('Restart Winc or run LspRestart for the changes to take effect.')
