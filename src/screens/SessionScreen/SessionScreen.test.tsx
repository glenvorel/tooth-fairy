import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SessionScreen } from './SessionScreen'
import { BRUSHING_SEQUENCE } from '../../data/sequence'
import { MODES } from '../../data/modes'

const mockUseQuotes = vi.hoisted(() => vi.fn(() => [] as Array<{ text: string; source?: string }>))
vi.mock('../../hooks/useQuotes', () => ({ useQuotes: mockUseQuotes }))

const mockArea = BRUSHING_SEQUENCE[0]
const defaultProps = {
  currentArea: mockArea,
  completedSteps: new Set<number>(),
  remainingSeconds: 20,
  sessionState: 'running' as const,
  mode: MODES[0],
  onPause: vi.fn(),
  onResume: vi.fn(),
  onStop: vi.fn(),
}

describe('SessionScreen', () => {
  it('renders DentalArch with correct activeZone', () => {
    const { container } = render(<SessionScreen {...defaultProps} />)
    const activePath = container.querySelector(`[data-zone-id="${mockArea.svgPathId}"]`)
    expect(activePath).toBeInTheDocument()
  })

  it('renders the area label text', () => {
    render(<SessionScreen {...defaultProps} />)
    expect(screen.getByText(/Front · Lower Left/i)).toBeInTheDocument()
  })

  it('renders Step 1 of 12', () => {
    render(<SessionScreen {...defaultProps} />)
    expect(screen.getByText(/step 1 of 12/i)).toBeInTheDocument()
  })

  it('renders Timer with correct seconds', () => {
    render(<SessionScreen {...defaultProps} remainingSeconds={15} />)
    expect(screen.getByText('15')).toBeInTheDocument()
  })

  it('renders ProgressBar', () => {
    const { getByRole } = render(<SessionScreen {...defaultProps} />)
    expect(getByRole('progressbar')).toBeInTheDocument()
  })

  it('Pause button renders when state=running', () => {
    render(<SessionScreen {...defaultProps} sessionState="running" />)
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument()
  })

  it('Resume button renders when state=paused', () => {
    render(<SessionScreen {...defaultProps} sessionState="paused" />)
    expect(screen.getByRole('button', { name: /resume/i })).toBeInTheDocument()
  })

  it('Stop button always renders', () => {
    render(<SessionScreen {...defaultProps} />)
    expect(screen.getByRole('button', { name: /stop/i })).toBeInTheDocument()
  })

  it('clicking Pause calls onPause', async () => {
    const onPause = vi.fn()
    render(<SessionScreen {...defaultProps} onPause={onPause} />)
    await userEvent.click(screen.getByRole('button', { name: /pause/i }))
    expect(onPause).toHaveBeenCalled()
  })

  it('clicking Resume calls onResume', async () => {
    const onResume = vi.fn()
    render(<SessionScreen {...defaultProps} sessionState="paused" onResume={onResume} />)
    await userEvent.click(screen.getByRole('button', { name: /resume/i }))
    expect(onResume).toHaveBeenCalled()
  })

  it('clicking Stop calls onStop', async () => {
    const onStop = vi.fn()
    render(<SessionScreen {...defaultProps} onStop={onStop} />)
    await userEvent.click(screen.getByRole('button', { name: /stop/i }))
    expect(onStop).toHaveBeenCalled()
  })
})

describe('SessionScreen quote display', () => {
  beforeEach(() => {
    mockUseQuotes.mockReset()
  })

  it('renders a non-empty quote text', () => {
    mockUseQuotes.mockReturnValue([{ text: 'Honey never spoils.' }])
    render(
      <SessionScreen
        currentArea={BRUSHING_SEQUENCE[0]}
        completedSteps={new Set()}
        remainingSeconds={20}
        sessionState="running"
        mode={MODES[0]}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onStop={vi.fn()}
      />
    )
    expect(screen.getByText(/honey never spoils/i)).toBeInTheDocument()
  })

  it('quote container has aria-live polite', () => {
    mockUseQuotes.mockReturnValue([{ text: 'A fact.' }])
    const { container } = render(
      <SessionScreen
        currentArea={BRUSHING_SEQUENCE[0]}
        completedSteps={new Set()}
        remainingSeconds={20}
        sessionState="running"
        mode={MODES[0]}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onStop={vi.fn()}
      />
    )
    expect(container.querySelector('[aria-live="polite"]')).not.toBeNull()
  })

  it('renders source attribution when source is present', () => {
    mockUseQuotes.mockReturnValue([{ text: 'Fact.', source: 'NASA' }])
    render(
      <SessionScreen
        currentArea={BRUSHING_SEQUENCE[0]}
        completedSteps={new Set()}
        remainingSeconds={20}
        sessionState="running"
        mode={MODES[0]}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onStop={vi.fn()}
      />
    )
    expect(screen.getByText(/— NASA/i)).toBeInTheDocument()
  })
})
