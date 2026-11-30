#!/usr/bin/env node
// Make a new project from zed-stack.
//
//   node scripts/new-project.mjs <name> <app...> [--brief <text>] [--dest <dir>] [--no-install]
//   node scripts/new-project.mjs plant-tracker web site --brief "Track when to water my plants"
//
// Apps: web, site, docs, ios, lib. docs needs lib.
// --brief goes into docs/plan.md. --no-install skips pnpm install and the
// formatter, and CI fails until you run both.
//
// It copies this repo to <dest> (default: ../<name>) with only the apps you
// pick, writes docs/plan.md and docs/checklist.md from scripts/templates/,
// renames every template name, and fails if one is left. Zero runs this
// script; you can also run it by hand. The template names are the same name in
// three cases, and they live only here:
//
//   zed-stack  → plant-tracker   package, Worker, portless and repo names
//   Zed Stack  → Plant Tracker   names that people see
//   ZedStack   → PlantTracker    Xcode target, Swift types, bundle ID

import { execFileSync } from 'node:child_process'
import { randomInt } from 'node:crypto'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const APPS = {
  web: 'apps/web',
  site: 'apps/site',
  docs: 'apps/docs',
  ios: 'apps/ios',
  lib: 'packages/lib',
}
const CLOUDFLARE_APPS = ['web', 'site', 'docs']

// Never copied: git history, installs, build output, local secrets, this
// script (a project made from the template does not make more projects), and
// zed-stack's own plan and checklist (a new project gets its own from
// scripts/templates/).
const SKIP = new Set([
  '.git',
  'node_modules',
  'dist',
  '.astro',
  '.wrangler',
  '.tanstack',
  'xcuserdata',
  'DerivedData',
  '.DS_Store',
  '.env',
  '.dev.vars',
])
const SKIP_PATHS = new Set(['scripts', 'docs/plan.md', 'docs/checklist.md'])
const TEMPLATES = join(ROOT, 'scripts/templates')
const NO_BRIEF = 'No brief yet. Ask the user what the project is for.'

// Worker names are DNS labels (63 characters at most), and a preview URL adds
// "pr-<number>-" and "-docs" to this name.
const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
const MAX_NAME_LENGTH = 40

// A Cloudflare rate limit namespace_id must be unique in the account. Two
// Workers with the same ID share one counter.
const MIN_NAMESPACE_ID = 1000
const MAX_NAMESPACE_ID = 2 ** 31 - 1

/** The three cases of a kebab-case project name: slug, Title Case and PascalCase. */
export const names = (slug) => {
  const words = slug.split('-')
  const upper = (word) => word[0].toUpperCase() + word.slice(1)
  return {
    pascal: words.map(upper).join(''),
    slug,
    title: words.map(upper).join(' '),
  }
}

const fail = (message) => {
  throw new Error(message)
}

const checkInput = ({ name, apps, dest }) => {
  if (!NAME_PATTERN.test(name) || name.length > MAX_NAME_LENGTH) {
    fail(
      `"${name}" is not a valid name. Use kebab-case: lowercase letters, digits and single dashes, ${MAX_NAME_LENGTH} characters at most, starting with a letter.`,
    )
  }
  if (apps.length === 0) fail(`Pick at least one app: ${Object.keys(APPS).join(', ')}`)
  for (const app of apps) {
    if (!APPS[app]) fail(`Unknown app "${app}". Pick from: ${Object.keys(APPS).join(', ')}`)
  }
  if (apps.includes('docs') && !apps.includes('lib')) {
    fail('docs is the docs site for lib, so it needs lib too.')
  }
  if (existsSync(dest)) fail(`${dest} already exists.`)
}

const walk = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))

const isBinary = (buffer) => buffer.includes(0)

// Markdown can hold blocks that only fit the template, or only one app:
//   <!-- template-only:start --> … <!-- template-only:end -->
//   <!-- app:web --> … <!-- /app:web -->
const stripBlocks = (text, apps) =>
  text
    .replace(/<!-- template-only:start -->[\s\S]*?<!-- template-only:end -->\n?/g, '')
    .replace(/<!-- app:(\w+) -->\n?([\s\S]*?)<!-- \/app:\1 -->\n?/g, (_, app, inner) =>
      apps.includes(app) ? inner : '',
    )
    .replace(/\n{3,}/g, '\n\n')

const rename = (text, project) =>
  text
    .replaceAll('ZedStack', project.pascal)
    .replaceAll('Zed Stack', project.title)
    .replaceAll('zed-stack', project.slug)

// Catches the template name in any case or spelling the rename above missed.
const LEFTOVER = /zed[-_ ]?stack|<!-- \/?(app:|template-only|brief)/i

/**
 * Makes a new project in `dest` from this repo, with only `apps`. Throws on
 * bad input or when a template name is left. Returns the project's names.
 */
export const createProject = ({ name, apps, dest, brief = '', install = true }) => {
  checkInput({ name, apps, dest })
  const project = names(name)
  const dropped = Object.keys(APPS).filter((app) => !apps.includes(app))
  const droppedPaths = new Set(dropped.map((app) => APPS[app]))
  for (const app of dropped) {
    droppedPaths.add(`.github/workflows/${app}.yml`)
    droppedPaths.add(`docs/${app}`)
  }
  if (!apps.some((app) => CLOUDFLARE_APPS.includes(app))) {
    droppedPaths.add('.github/workflows/cloudflare.yml')
  }

  cpSync(ROOT, dest, {
    filter: (source) => {
      const path = relative(ROOT, source)
      return !SKIP.has(basename(source)) && !SKIP_PATHS.has(path) && !droppedPaths.has(path)
    },
    recursive: true,
    verbatimSymlinks: true,
  })

  // Written before the rename below, so their template names change too.
  mkdirSync(join(dest, 'docs'), { recursive: true })
  cpSync(join(TEMPLATES, 'checklist.md'), join(dest, 'docs/checklist.md'))
  const plan = readFileSync(join(TEMPLATES, 'plan.md'), 'utf8')
  writeFileSync(
    join(dest, 'docs/plan.md'),
    plan.replace('<!-- brief -->', () => brief.trim() || NO_BRIEF),
  )

  for (const file of walk(dest)) {
    if (basename(file) === 'pnpm-lock.yaml') continue
    const buffer = readFileSync(file)
    if (isBinary(buffer)) continue
    let text = rename(buffer.toString('utf8'), project)
    if (file.endsWith('.md')) text = stripBlocks(text, apps)
    if (file.endsWith('wrangler.jsonc')) {
      text = text.replace(
        /"namespace_id": "\d+"/g,
        () => `"namespace_id": "${randomInt(MIN_NAMESPACE_ID, MAX_NAMESPACE_ID)}"`,
      )
    }
    writeFileSync(file, text)
  }

  // Paths last, deepest first, so renaming a folder never moves a path that
  // is still waiting to be renamed.
  const paths = readdirSync(dest, { recursive: true, withFileTypes: true })
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((path) => basename(path).includes('ZedStack'))
    .sort((a, b) => b.length - a.length)
  for (const path of paths) {
    renameSync(path, join(dirname(path), basename(path).replaceAll('ZedStack', project.pascal)))
  }

  const rootPackage = join(dest, 'package.json')
  const pkg = JSON.parse(readFileSync(rootPackage, 'utf8'))
  delete pkg.scripts['test:template']
  writeFileSync(rootPackage, `${JSON.stringify(pkg, null, 2)}\n`)

  const leftovers = walk(dest)
    .filter((file) => basename(file) !== 'pnpm-lock.yaml')
    .filter((file) => {
      if (LEFTOVER.test(relative(dest, file))) return true
      const buffer = readFileSync(file)
      return !isBinary(buffer) && LEFTOVER.test(buffer.toString('utf8'))
    })
  if (leftovers.length > 0) {
    fail(
      `Template names are still in:\n${leftovers.map((file) => `  ${relative(dest, file)}`).join('\n')}`,
    )
  }

  // The copied lockfile still lists the apps that were dropped, and CI
  // installs with --frozen-lockfile, so the install prunes it before the
  // first push. The new names have other lengths, so Markdown tables need
  // the formatter again, or CI's `vp check` fails.
  if (install) {
    execFileSync('pnpm', ['install'], { cwd: dest, stdio: 'inherit' })
    execFileSync('pnpm', ['exec', 'vp', 'fmt'], { cwd: dest, stdio: 'inherit' })
  }

  return project
}

const main = () => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      brief: { type: 'string', default: '' },
      dest: { type: 'string' },
      'no-install': { type: 'boolean', default: false },
    },
  })
  const [name, ...apps] = positionals
  if (!name) {
    console.error(
      'Usage: node scripts/new-project.mjs <name> <app...> [--brief <text>] [--dest <dir>] [--no-install]',
    )
    console.error(`Apps: ${Object.keys(APPS).join(', ')}`)
    process.exit(1)
  }
  const dest = resolve(values.dest ?? join(ROOT, '..', name))
  const project = createProject({
    apps,
    brief: values.brief,
    dest,
    install: !values['no-install'],
    name,
  })
  process.stdout.write(
    [
      `Made ${project.title} in ${dest}`,
      `Apps: ${apps.join(', ')}`,
      apps.includes('ios')
        ? `Xcode target: ${project.pascal}, bundle ID: wtf.zander.${project.pascal}`
        : '',
      'Next: work through docs/checklist.md.',
    ]
      .filter(Boolean)
      .join('\n') + '\n',
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
