import type { BrushingArea } from '../types'

// Prescribed sequence: 4 Front → 4 Inner → 4 Back
// Within each side group: lower-left → lower-right → upper-right → upper-left
export const BRUSHING_SEQUENCE: BrushingArea[] = [
  // Steps 1-4: Front (cheek/lip facing side)
  {
    id: 'front-lower-left',
    step: 1,
    quadrant: 'lower-left',
    side: 'front',
    label: 'Front · Lower Left',
    svgPathId: 'zone-front-lower-left',
  },
  {
    id: 'front-lower-right',
    step: 2,
    quadrant: 'lower-right',
    side: 'front',
    label: 'Front · Lower Right',
    svgPathId: 'zone-front-lower-right',
  },
  {
    id: 'front-upper-right',
    step: 3,
    quadrant: 'upper-right',
    side: 'front',
    label: 'Front · Upper Right',
    svgPathId: 'zone-front-upper-right',
  },
  {
    id: 'front-upper-left',
    step: 4,
    quadrant: 'upper-left',
    side: 'front',
    label: 'Front · Upper Left',
    svgPathId: 'zone-front-upper-left',
  },

  // Steps 5-8: Inner (tongue/palate facing side)
  {
    id: 'inner-lower-left',
    step: 5,
    quadrant: 'lower-left',
    side: 'inner',
    label: 'Inner · Lower Left',
    svgPathId: 'zone-inner-lower-left',
  },
  {
    id: 'inner-lower-right',
    step: 6,
    quadrant: 'lower-right',
    side: 'inner',
    label: 'Inner · Lower Right',
    svgPathId: 'zone-inner-lower-right',
  },
  {
    id: 'inner-upper-right',
    step: 7,
    quadrant: 'upper-right',
    side: 'inner',
    label: 'Inner · Upper Right',
    svgPathId: 'zone-inner-upper-right',
  },
  {
    id: 'inner-upper-left',
    step: 8,
    quadrant: 'upper-left',
    side: 'inner',
    label: 'Inner · Upper Left',
    svgPathId: 'zone-inner-upper-left',
  },

  // Steps 9-12: Back (biting surface)
  {
    id: 'back-lower-left',
    step: 9,
    quadrant: 'lower-left',
    side: 'back',
    label: 'Back · Lower Left',
    svgPathId: 'zone-back-lower-left',
  },
  {
    id: 'back-lower-right',
    step: 10,
    quadrant: 'lower-right',
    side: 'back',
    label: 'Back · Lower Right',
    svgPathId: 'zone-back-lower-right',
  },
  {
    id: 'back-upper-right',
    step: 11,
    quadrant: 'upper-right',
    side: 'back',
    label: 'Back · Upper Right',
    svgPathId: 'zone-back-upper-right',
  },
  {
    id: 'back-upper-left',
    step: 12,
    quadrant: 'upper-left',
    side: 'back',
    label: 'Back · Upper Left',
    svgPathId: 'zone-back-upper-left',
  },
]
