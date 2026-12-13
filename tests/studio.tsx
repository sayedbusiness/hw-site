/** Synthetic QA fixture only (not a production entry): renders a sample lesson through the real server renderer. */
import React from 'react'
import { createRoot } from 'react-dom/client'
import { LearningStudio } from '../src/components/learning'
import { SITE_CSS } from '../src/components/site-css'
import type { Lesson } from '../src/curriculum/types'
import { renderLessonHtml } from '../src/server/rich'
import sample from './fixtures/qa-sample-lesson.json'

const fixture = renderLessonHtml(sample as unknown as Lesson)

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div className="qf">
      <style>{SITE_CSS}</style>
      <main className="qf-wrap" style={{ paddingTop: 24 }}>
        <h1>Component verification</h1>
        <LearningStudio lessons={[fixture]} storageKey="qa-fixture" />
      </main>
    </div>
  </React.StrictMode>,
)
