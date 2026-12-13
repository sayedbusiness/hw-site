import '@tanstack/react-start/server-only'

import { BUNDLES } from '../curriculum/catalog'
import type { Lesson } from '../curriculum/types'
import { renderLessonHtml } from './rich'

/**
 * Lesson bodies, answers and explanations. Server only: the `.server.ts` name and the marker import make the build
 * fail if browser code imports this file, and each lesson JSON is its own lazy server chunk. Call only after an
 * access check. Only lessons in the published manifest (bundles.json) are served; drafts never leave the server.
 */
const files = import.meta.glob<Lesson>('./lessons/**/*.json', { import: 'default' })
const loaders = new Map(Object.entries(files).map(([path, load]) => [path.slice(path.lastIndexOf('/') + 1, -5), load]))
const published = new Set(BUNDLES.map((b) => b.slug))
const rendered = new Map<string, Promise<Lesson>>()

/** The rendered lesson (rich text and math already turned into safe HTML/MathML). */
export function lessonContent(slug: string): Promise<Lesson> {
  const load = published.has(slug) ? loaders.get(slug) : undefined
  if (!load) return Promise.reject(new Error('Study content unavailable'))
  let lesson = rendered.get(slug)
  if (!lesson) {
    lesson = load().then(renderLessonHtml)
    lesson.catch(() => rendered.delete(slug))
    rendered.set(slug, lesson)
  }
  return lesson
}
