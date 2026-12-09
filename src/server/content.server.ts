import '@tanstack/react-start/server-only'

import type { ItemContent } from '../access'
import type { Item } from '../library'

/**
 * The study content of each library item. Server only: the `.server.ts` name and the marker import above make
 * the build fail if anything in the browser bundle imports this file. Load it only after an access check.
 */
export function itemContent(item: Item): ItemContent {
  return {
    heading: item.title,
    intro: item.description,
    outline:
      item.kind === 'Practice test'
        ? ['Full-length timed and untimed modes', 'Instant feedback with an explanation for every answer', 'Shuffled retakes and retry-only-your-misses']
        : ['One topic per page, in plain language', 'Diagrams and worked examples', 'Common test traps flagged'],
    note: 'Content coming soon. Your unlock is saved to your Whop account, so it will be here when this item goes live.',
  }
}
