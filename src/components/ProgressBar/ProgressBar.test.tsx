import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('renders a progressbar element', () => {
    const { getByRole } = render(<ProgressBar completedSteps={0} />)
    expect(getByRole('progressbar')).toBeInTheDocument()
  })

  it('aria-valuenow equals completedSteps', () => {
    const { getByRole } = render(<ProgressBar completedSteps={5} />)
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '5')
  })

  it('aria-valuemax equals 12', () => {
    const { getByRole } = render(<ProgressBar completedSteps={0} />)
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuemax', '12')
  })

  it('fill width reflects completed/12 ratio', () => {
    const { container } = render(<ProgressBar completedSteps={6} />)
    const fill = container.querySelector('[data-testid="progress-fill"]')
    expect(fill).toHaveStyle({ width: '50%' })
  })
})
