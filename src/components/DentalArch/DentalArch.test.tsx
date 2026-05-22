import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { DentalArch } from './DentalArch'

describe('DentalArch', () => {
  it('renders an SVG element', () => {
    const { container } = render(<DentalArch activeZoneId={null} completedZoneIds={new Set()} />)
    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('renders exactly 12 path elements with data-zone-id attributes', () => {
    const { container } = render(<DentalArch activeZoneId={null} completedZoneIds={new Set()} />)
    const paths = container.querySelectorAll('[data-zone-id]')
    expect(paths).toHaveLength(12)
  })

  it('active zone path has class active', () => {
    const { container } = render(
      <DentalArch activeZoneId="zone-inner-lower-left" completedZoneIds={new Set()} />
    )
    const activePath = container.querySelector('[data-zone-id="zone-inner-lower-left"]')
    // SVG className is an SVGAnimatedString; use getAttribute
    expect(activePath?.getAttribute('class')).toMatch(/active/)
  })

  it('completed zone paths have class completed', () => {
    const completedIds = new Set(['zone-inner-lower-left', 'zone-inner-lower-right'])
    const { container } = render(<DentalArch activeZoneId={null} completedZoneIds={completedIds} />)
    completedIds.forEach((id) => {
      const path = container.querySelector(`[data-zone-id="${id}"]`)
      expect(path?.getAttribute('class')).toMatch(/completed/)
    })
  })

  it('inactive zones have class inactive', () => {
    const { container } = render(
      <DentalArch activeZoneId="zone-inner-lower-left" completedZoneIds={new Set()} />
    )
    const inactivePath = container.querySelector('[data-zone-id="zone-inner-lower-right"]')
    expect(inactivePath?.getAttribute('class')).toMatch(/inactive/)
  })

  it('active path has data-pulse="true" attribute', () => {
    const { container } = render(
      <DentalArch activeZoneId="zone-inner-lower-left" completedZoneIds={new Set()} />
    )
    const activePath = container.querySelector('[data-zone-id="zone-inner-lower-left"]')
    expect(activePath?.getAttribute('data-pulse')).toBe('true')
  })

  it('completed paths have data-done="true" attribute', () => {
    const completedIds = new Set(['zone-inner-lower-left', 'zone-inner-lower-right'])
    const { container } = render(<DentalArch activeZoneId={null} completedZoneIds={completedIds} />)
    completedIds.forEach((id) => {
      const path = container.querySelector(`[data-zone-id="${id}"]`)
      expect(path?.getAttribute('data-done')).toBe('true')
    })
  })
})
