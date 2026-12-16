import { Literata, Source_Sans_3 } from 'next/font/google'

// Neutral, Greek-capable faces that no concept uses. Loaded only for the lab routes.
export const labDisplay = Literata({ subsets: ['latin', 'greek'], variable: '--lab-display', display: 'swap' })
export const labText = Source_Sans_3({ subsets: ['latin', 'greek'], variable: '--lab-text', display: 'swap' })
