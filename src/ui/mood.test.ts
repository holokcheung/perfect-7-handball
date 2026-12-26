// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { Finish, Run } from '../engine/types'
import { mood, useStatusBar } from './mood'

const cup = (finish: Finish, last: 'W' | 'L', perfect = false) =>
  mood({ kind: 'nation', finish, perfect, matches: [{ result: 'W' }, { result: last }] } as unknown as Run)

it('switches the lights off for who goes out before the medals, and not for a medal', () => {
  expect(cup('champion', 'W', true)).toBe('perfect')
  expect(cup('champion', 'W')).toBe('won')
  expect(cup('silver', 'L')).toBe('plain')
  expect(cup('bronze', 'W')).toBe('plain')
  expect(cup('fourth', 'L')).toBe('out')
  expect(cup('quarter-final', 'L')).toBe('out')
  // Not enough points, although the last match was won.
  expect(cup('main-round', 'W')).toBe('out')
  expect(cup('group', 'W')).toBe('out')
})

it('gives the strip of the browser behind the clock the colour of the page, and gives it back', () => {
  document.head.innerHTML = '<meta name="theme-color" content="#8FD3C1">'
  const page = document.documentElement.style
  const strip = () => document.querySelector('meta')!.getAttribute('content')
  page.backgroundColor = 'rgb(42, 16, 54)'
  const { unmount } = renderHook(() => useStatusBar('out'))
  expect(strip()).toBe('rgb(42, 16, 54)')
  page.backgroundColor = 'rgb(143, 211, 193)'
  unmount()
  expect(strip()).toBe('rgb(143, 211, 193)')
})
