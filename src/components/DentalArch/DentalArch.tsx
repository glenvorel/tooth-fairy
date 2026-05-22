import styles from './DentalArch.module.css'

interface DentalArchProps {
  activeZoneId: string | null
  completedZoneIds: Set<string>
}

// Occlusal (top-down) dental arch SVG — 12 individually addressable zones
// Outer ring (r≈140): Front/lips side
// Middle ring (r≈100): Inner/biting surface
// Inner ring (r≈60): Back/throat side
//
// Quadrant layout (dentist's view, mirrored L/R):
//   Upper arch: top half of circle
//   Lower arch: bottom half of circle
//   Left/Right split at vertical midline

const ZONE_PATHS: Record<string, string> = {
  // === INNER (biting surface, ring r≈60–r≈100, evenodd punches centre hole) ===
  // Lower arch
  'zone-inner-lower-left':
    'M 160 160 L 60 160 A 100 100 0 0 0 160 260 Z M 160 160 L 100 160 A 60 60 0 0 0 160 220 Z',
  'zone-inner-lower-right':
    'M 160 160 L 260 160 A 100 100 0 0 1 160 260 Z M 160 160 L 220 160 A 60 60 0 0 1 160 220 Z',
  // Upper arch
  'zone-inner-upper-right':
    'M 160 160 L 260 160 A 100 100 0 0 0 160 60 Z M 160 160 L 220 160 A 60 60 0 0 0 160 100 Z',
  'zone-inner-upper-left':
    'M 160 160 L 60 160 A 100 100 0 0 1 160 60 Z M 160 160 L 100 160 A 60 60 0 0 1 160 100 Z',

  // === FRONT (lip/cheek side, outer ring r≈140 minus r≈100) ===
  // Lower arch
  'zone-front-lower-left':
    'M 160 160 L 20 160 A 140 140 0 0 0 160 300 Z M 160 160 L 60 160 A 100 100 0 0 0 160 260 Z',
  'zone-front-lower-right':
    'M 160 160 L 300 160 A 140 140 0 0 1 160 300 Z M 160 160 L 260 160 A 100 100 0 0 1 160 260 Z',
  // Upper arch
  'zone-front-upper-right':
    'M 160 160 L 300 160 A 140 140 0 0 0 160 20 Z M 160 160 L 260 160 A 100 100 0 0 0 160 60 Z',
  'zone-front-upper-left':
    'M 160 160 L 20 160 A 140 140 0 0 1 160 20 Z M 160 160 L 60 160 A 100 100 0 0 1 160 60 Z',

  // === BACK (tongue/palate side, inner ring r≈60) ===
  // Lower arch
  'zone-back-lower-left': 'M 160 160 L 100 160 A 60 60 0 0 0 160 220 Z',
  'zone-back-lower-right': 'M 160 160 L 220 160 A 60 60 0 0 1 160 220 Z',
  // Upper arch
  'zone-back-upper-right': 'M 160 160 L 220 160 A 60 60 0 0 0 160 100 Z',
  'zone-back-upper-left': 'M 160 160 L 100 160 A 60 60 0 0 1 160 100 Z',
}

function getZoneClass(
  zoneId: string,
  activeZoneId: string | null,
  completedZoneIds: Set<string>
): string {
  if (zoneId === activeZoneId) return styles.active
  if (completedZoneIds.has(zoneId)) return styles.completed
  return styles.inactive
}

export function DentalArch({ activeZoneId, completedZoneIds }: DentalArchProps) {
  return (
    <svg
      viewBox="0 0 320 320"
      width="280"
      height="280"
      aria-label="Dental arch diagram showing 12 brushing zones"
      role="img"
    >
      <defs>
        <radialGradient id="arch-bg-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.06" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Subtle background glow */}
      <circle cx="160" cy="160" r="150" fill="url(#arch-bg-glow)" />
      {Object.entries(ZONE_PATHS)
        .sort(([a], [b]) => {
          // Render active zone last so its glow appears on top of all other zones
          if (a === activeZoneId) return 1
          if (b === activeZoneId) return -1
          return 0
        })
        .map(([zoneId, d]) => (
          <path
            key={zoneId}
            d={d}
            data-zone-id={zoneId}
            data-pulse={zoneId === activeZoneId ? 'true' : undefined}
            data-done={completedZoneIds.has(zoneId) ? 'true' : undefined}
            className={`${styles.zone} ${getZoneClass(zoneId, activeZoneId, completedZoneIds)}`}
            fillRule="evenodd"
          />
        ))}
      {/* Centre dot for visual reference */}
      <circle cx="160" cy="160" r="8" fill="var(--surface)" />
    </svg>
  )
}
