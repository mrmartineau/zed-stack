import { describe, expect, test } from 'vite-plus/test'

import { hello } from './index.js'

describe('hello', () => {
  test('returns a greeting with the provided name', () => {
    expect(hello('Vite')).toBe('Hello, Vite!')
  })
})
