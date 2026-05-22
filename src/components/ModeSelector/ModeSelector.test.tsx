import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ModeSelector } from './ModeSelector'
import { MODES } from '../../data/modes'

describe('ModeSelector', () => {
  it('renders both Short and Long options', () => {
    render(<ModeSelector modes={MODES} selected={MODES[0]} onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: /short/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /long/i })).toBeInTheDocument()
  })

  it('selected mode has aria-pressed=true', () => {
    render(<ModeSelector modes={MODES} selected={MODES[0]} onChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: /short/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /long/i })).toHaveAttribute('aria-pressed', 'false')
  })

  it('clicking inactive option calls onChange with that mode', async () => {
    const onChange = vi.fn()
    render(<ModeSelector modes={MODES} selected={MODES[0]} onChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: /long/i }))
    expect(onChange).toHaveBeenCalledWith(MODES[1])
  })

  it('displays total time label for each option', () => {
    render(<ModeSelector modes={MODES} selected={MODES[0]} onChange={vi.fn()} />)
    expect(screen.getByText(/4 minutes/i)).toBeInTheDocument()
    expect(screen.getByText(/6 minutes/i)).toBeInTheDocument()
  })
})
