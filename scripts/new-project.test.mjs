import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vite-plus/test'
import { createProject, names } from './new-project.mjs'

const tmp = mkdtempSync(join(tmpdir(), 'new-project-'))
const read = (...path) => readFileSync(join(...path), 'utf8')

test('names gives the three cases', () => {
  expect(names('plant-tracker')).toEqual({
    pascal: 'PlantTracker',
    slug: 'plant-tracker',
    title: 'Plant Tracker',
  })
})

test('web and site: renames Workers and drops the other apps', () => {
  const dest = join(tmp, 'web-site')
  createProject({
    apps: ['web', 'site'],
    brief: 'Track when to water $& my plants',
    dest,
    install: false,
    name: 'plant-tracker',
  })

  expect(read(dest, 'apps/web/wrangler.jsonc')).toMatch(/"name": "plant-tracker"/)
  expect(read(dest, 'apps/site/wrangler.jsonc')).toMatch(/"name": "plant-tracker-site"/)
  expect(read(dest, 'apps/web/wrangler.jsonc')).not.toMatch(/"namespace_id": "1001"/)
  const pkg = JSON.parse(read(dest, 'package.json'))
  expect(pkg.name).toBe('plant-tracker')
  expect(pkg.scripts['test:template']).toBeUndefined()
  for (const gone of [
    'apps/ios',
    'apps/docs',
    'packages/lib',
    'scripts',
    '.github/workflows/lib.yml',
  ]) {
    expect(existsSync(join(dest, gone)), gone).toBe(false)
  }
  expect(existsSync(join(dest, '.github/workflows/cloudflare.yml'))).toBe(true)
  expect(existsSync(join(dest, 'docs/web/setup.md'))).toBe(true)
  expect(read(dest, 'docs/plan.md')).toMatch(/## Web app/)
  expect(read(dest, 'docs/plan.md')).not.toMatch(/## iOS app/)
  expect(read(dest, 'docs/checklist.md')).toMatch(/^# Plant Tracker: checklist/)
  expect(read(dest, 'docs/checklist.md')).not.toMatch(/apps\/ios/)
  expect(read(dest, 'docs/plan.md')).toMatch(/^# Plant Tracker: project plan/)
  expect(read(dest, 'docs/plan.md')).toContain('Track when to water $& my plants')
})

test('ios: renames the Xcode project and drops the Cloudflare workflow', () => {
  const dest = join(tmp, 'ios')
  createProject({ apps: ['ios'], dest, install: false, name: 'plant-tracker' })

  expect(existsSync(join(dest, 'apps/ios/PlantTracker.xcodeproj'))).toBe(true)
  expect(existsSync(join(dest, 'apps/ios/PlantTracker/PlantTrackerApp.swift'))).toBe(true)
  expect(read(dest, 'apps/ios/fastlane/Appfile')).toMatch(/wtf\.zander\.PlantTracker/)
  expect(existsSync(join(dest, '.github/workflows/cloudflare.yml'))).toBe(false)
  expect(read(dest, 'docs/plan.md')).toContain('No brief yet.')
  expect(existsSync(join(dest, 'docs/web'))).toBe(false)
})

test('refuses bad input', () => {
  const dest = join(tmp, 'bad')
  const make =
    (name, apps, to = dest) =>
    () =>
      createProject({ apps, dest: to, install: false, name })
  expect(make('Plant Tracker', ['web'])).toThrow(/not a valid name/)
  expect(make('plant', ['docs'])).toThrow(/needs lib/)
  expect(make('plant', [])).toThrow(/at least one/)
  expect(make('plant', ['web'], tmp)).toThrow(/already exists/)
})
