// Decorative pattern tiles as plain SVG data. Each pattern is one repeating
// tile: an `<svg>` with `attributes` holding the `nodes` children. Paint
// uses `currentColor`, so the surrounding text colour (or a palette
// utility) colours a pattern. Rendering stays in the adapters, which can
// draw a tile as an SVG `<pattern>` and size it from
// `--sp-pattern-cell-*`. The CSS layer (`sp-pattern--<name>`) is generated
// from this file by scripts/build-patterns.ts.
//
// Self-contained on purpose: the build script imports this file directly.

/** A child element: `[tag, attributes, children?]`. */
export type PatternNode = [
  tag: string,
  attributes: Record<string, string | number>,
  children?: PatternNode[]
]

export interface PatternDefinition {
  /** Tile width in user units. One tile spans one pattern cell. */
  width: number
  /** Tile height in user units, so non-square tiles keep their ratio. */
  height: number
  /** Attributes for the tile's `<svg>` element (paint and stroke). */
  attributes: Record<string, string | number>
  nodes: PatternNode[]
}

export const PATTERN_NAMES = [
  'dots',
  'grid',
  'cross',
  'plus',
  'diagonal',
  'horizontal',
  'vertical',
  'checker',
  'zigzag',
  'waves',
  'topographic',
  'circuit',
  'hexagons',
  'triangles',
  'isometric',
  'noise'
] as const

export type PatternName = (typeof PATTERN_NAMES)[number]

const fill = { fill: 'currentColor' }
const stroke = (width: number): Record<string, string | number> => ({
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': width,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
})

export const patternSet: Record<PatternName, PatternDefinition> = {
  dots: {
    width: 24,
    height: 24,
    attributes: fill,
    nodes: [['circle', { cx: 12, cy: 12, r: 2 }]]
  },
  grid: {
    width: 24,
    height: 24,
    attributes: stroke(1),
    nodes: [['path', { d: 'M12 0V24M0 12H24' }]]
  },
  cross: {
    width: 24,
    height: 24,
    attributes: stroke(1.5),
    nodes: [['path', { d: 'M9 9L15 15M15 9L9 15' }]]
  },
  plus: {
    width: 24,
    height: 24,
    attributes: stroke(1.5),
    nodes: [['path', { d: 'M12 8V16M8 12H16' }]]
  },
  diagonal: {
    width: 24,
    height: 24,
    attributes: { ...stroke(1.5), 'stroke-linecap': 'square' },
    nodes: [['path', { d: 'M-2 2L2 -2M0 24L24 0M22 26L26 22' }]]
  },
  horizontal: {
    width: 24,
    height: 24,
    attributes: stroke(1.5),
    nodes: [['path', { d: 'M-1 12H25' }]]
  },
  vertical: {
    width: 24,
    height: 24,
    attributes: stroke(1.5),
    nodes: [['path', { d: 'M12 -1V25' }]]
  },
  checker: {
    width: 24,
    height: 24,
    attributes: fill,
    nodes: [['path', { d: 'M0 0H12V12H0ZM12 12H24V24H12Z' }]]
  },
  zigzag: {
    width: 24,
    height: 24,
    attributes: stroke(1.5),
    nodes: [['path', { d: 'M-1 17.33L6 8L12 16L18 8L25 17.33' }]]
  },
  waves: {
    width: 24,
    height: 24,
    attributes: stroke(1.5),
    nodes: [['path', { d: 'M0 12C3 6 9 6 12 12S21 18 24 12' }]]
  },
  topographic: {
    width: 24,
    height: 24,
    attributes: stroke(1),
    nodes: [
      [
        'path',
        {
          d: 'M12 3C17 3 21 7 21 12S17 21 12 21S3 17 3 12S7 3 12 3ZM12 7.5C15 7.5 16.5 9.5 16.5 12S15 16.5 12 16.5S7.5 15 7.5 12S9 7.5 12 7.5Z'
        }
      ]
    ]
  },
  circuit: {
    width: 24,
    height: 24,
    attributes: stroke(1.25),
    nodes: [
      ['path', { d: 'M-1 6H6L10 10H14L18 6H25M12 10V16M-1 18H10M14 18H25' }],
      ['circle', { cx: 12, cy: 18, r: 2 }]
    ]
  },
  // Flat-topped honeycomb: side 8, so the tile is 3 sides wide and two
  // half-heights (8 * sqrt(3)) tall.
  hexagons: {
    width: 24,
    height: 13.8564,
    attributes: stroke(1),
    nodes: [
      ['path', { d: 'M0 6.9282L4 0H12L16 6.9282L12 13.8564H4ZM16 6.9282H24' }]
    ]
  },
  // Equilateral triangles with side 12: one tile is one side wide and two
  // triangle heights (12 * sqrt(3)) tall.
  triangles: {
    width: 12,
    height: 20.7846,
    attributes: stroke(0.75),
    nodes: [
      [
        'path',
        { d: 'M0 0H12M0 10.3923H12M0 20.7846H12M0 0L12 20.7846M12 0L0 20.7846' }
      ]
    ]
  },
  // The triangle lattice turned a quarter: verticals plus 30° diagonals.
  isometric: {
    width: 20.7846,
    height: 12,
    attributes: stroke(0.75),
    nodes: [
      [
        'path',
        { d: 'M0 0V12M10.3923 0V12M20.7846 0V12M0 0L20.7846 12M0 12L20.7846 0' }
      ]
    ]
  },
  noise: {
    width: 24,
    height: 24,
    attributes: fill,
    nodes: [
      [
        'filter',
        { id: 'sp-pattern-noise', x: 0, y: 0, width: '100%', height: '100%' },
        [
          [
            'feTurbulence',
            {
              type: 'fractalNoise',
              baseFrequency: 0.9,
              numOctaves: 2,
              stitchTiles: 'stitch',
              result: 'grain'
            }
          ],
          // currentColor, kept only where the noise has alpha.
          ['feFlood', { 'flood-color': 'currentColor' }],
          ['feComposite', { in2: 'grain', operator: 'in' }]
        ]
      ],
      ['rect', { width: 24, height: 24, filter: 'url(#sp-pattern-noise)' }]
    ]
  }
}
