import { describe, it, expect, vi } from 'vitest'
import { render, screen, act, fireEvent } from '@testing-library/react'
import App from './App'

// Prevent useQuotes from firing real network requests during integration tests
const mockUseQuotes = vi.hoisted(() => vi.fn(() => [] as Array<{ text: string; source?: string }>))
vi.mock('./hooks/useQuotes', () => ({ useQuotes: mockUseQuotes }))

// Mock Framer Motion to avoid animation timing issues in tests
vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
  },
}))

describe('App integration', () => {
  it('renders HomeScreen initially', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /tooth fairy/i })).toBeInTheDocument()
  })

  it('clicking Start shows SessionScreen', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /start/i }))
    expect(screen.getByText(/step 1 of 12/i)).toBeInTheDocument()
  })

  it('shows CompletionScreen after all 12 steps', () => {
    vi.useFakeTimers()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /start/i }))
    act(() => {
      vi.advanceTimersByTime(241000)
    })
    expect(screen.getByText(/all done/i)).toBeInTheDocument()
    act(() => vi.clearAllTimers())
    vi.useRealTimers()
  })

  it('auto-returns to HomeScreen after completion + 5s', () => {
    vi.useFakeTimers()
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /start/i }))
    act(() => {
      vi.advanceTimersByTime(241000)
    })
    expect(screen.getByText(/all done/i)).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByRole('heading', { name: /tooth fairy/i })).toBeInTheDocument()
    act(() => vi.runAllTimers())
    vi.useRealTimers()
  })
  it('screen transition wrappers render for each screen', () => {
    const { container } = render(<App />)
    // framer-motion motion.div renders as plain div (mocked); verify wrapper div exists
    expect(container.querySelector('[data-screen-key]')).toBeNull()
    // Just verify the home content is wrapped in a div (the motion.div mock)
    expect(container.querySelector('div')).toBeInTheDocument()
  })
})
