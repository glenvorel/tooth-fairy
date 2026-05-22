import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HomeScreen } from './HomeScreen'
import { DEFAULT_MODE, MODES } from '../../data/modes'

describe('HomeScreen', () => {
  it('renders Tooth Fairy heading', () => {
    render(<HomeScreen onStart={vi.fn()} />)
    expect(screen.getByRole('heading', { name: /tooth fairy/i })).toBeInTheDocument()
  })

  it('renders Start button', () => {
    render(<HomeScreen onStart={vi.fn()} />)
    expect(screen.getByRole('button', { name: /start/i })).toBeInTheDocument()
  })

  it('clicking Start calls onStart with the default SessionMode (Short)', async () => {
    const onStart = vi.fn()
    render(<HomeScreen onStart={onStart} />)
    await userEvent.click(screen.getByRole('button', { name: /start/i }))
    expect(onStart).toHaveBeenCalledWith(DEFAULT_MODE)
  })

  it('renders ModeSelector', () => {
    render(<HomeScreen onStart={vi.fn()} />)
    expect(screen.getByRole('group', { name: /session length/i })).toBeInTheDocument()
  })

  it('default selected mode is Short', () => {
    render(<HomeScreen onStart={vi.fn()} />)
    expect(screen.getByRole('button', { name: /short/i })).toHaveAttribute('aria-pressed', 'true')
  })

  it('clicking Long then Start calls onStart with Long mode', async () => {
    const onStart = vi.fn()
    render(<HomeScreen onStart={onStart} />)
    await userEvent.click(screen.getByRole('button', { name: /long/i }))
    await userEvent.click(screen.getByRole('button', { name: /start/i }))
    expect(onStart).toHaveBeenCalledWith(MODES[1])
  })
})
