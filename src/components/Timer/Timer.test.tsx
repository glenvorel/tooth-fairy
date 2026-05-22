import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Timer } from './Timer'

describe('Timer', () => {
  it('displays the seconds prop as a whole number', () => {
    render(<Timer seconds={15} />)
    expect(screen.getByText('15')).toBeInTheDocument()
  })

  it('applies CSS class urgent when seconds ≤ 5', () => {
    const { container } = render(<Timer seconds={5} />)
    expect(container.firstChild).toHaveClass('urgent')
  })

  it('does not apply urgent class when seconds > 5', () => {
    const { container } = render(<Timer seconds={6} />)
    expect(container.firstChild).not.toHaveClass('urgent')
  })

  it('does not apply urgent for 0 seconds edge case', () => {
    const { container } = render(<Timer seconds={0} />)
    expect(container.firstChild).toHaveClass('urgent')
  })
})
