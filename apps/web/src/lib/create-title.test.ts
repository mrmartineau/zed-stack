import { describe, expect, it } from 'vite-plus/test'
import { CONTENT } from '@/constants'
import { createTitle } from './create-title'

describe('createTitle', () => {
  it('returns the app name when no page name is given', () => {
    expect(createTitle()).toEqual(CONTENT.appName)
  })

  it('looks up a CONTENT key', () => {
    expect(createTitle('signInTitle')).toEqual('Sign in — Zed Stack')
  })

  it('uses the text as it is when it is not a CONTENT key', () => {
    expect(createTitle('Zander')).toEqual('Zander — Zed Stack')
  })

  it('treats inherited object names as plain text', () => {
    expect(createTitle('toString')).toEqual('toString — Zed Stack')
    expect(createTitle('__proto__')).toEqual('__proto__ — Zed Stack')
  })
})
