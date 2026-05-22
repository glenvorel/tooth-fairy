import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CompletionScreen } from './CompletionScreen'
import { MODES } from '../../data/modes'

describe('CompletionScreen', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders congratulations heading', () => {
    render(<CompletionScreen sessionMode={MODES[0]} />)
    expect(screen.getByText(/all done/i)).toBeInTheDocument()
  })

  it('renders session duration summary text', () => {
    render(<CompletionScreen sessionMode={MODES[0]} />)
    expect(screen.getByText(/4 minutes/i)).toBeInTheDocument()
  })

  it('renders a countdown indicator for auto-return', () => {
    const { container } = render(<CompletionScreen sessionMode={MODES[0]} />)
    expect(container.querySelector('[data-testid="auto-return-countdown"]')).toBeInTheDocument()
  })

  it('renders a confetti container element', () => {
    render(<CompletionScreen sessionMode={MODES[0]} />)
    expect(screen.getByTestId('confetti')).toBeInTheDocument()
  })
})
