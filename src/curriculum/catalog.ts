import courseData from './courses.json'
import bundleData from './bundles.json'
import type { Course, BundleMeta } from './types'
export const COURSES: Course[] = courseData
/** Written by scripts/catalog.ts, which narrows format to topic or final; JSON imports widen it to string. */
export const BUNDLES = bundleData as BundleMeta[]
export const CATALOG_SOURCE =
  'https://www.egusd.net/_global-documents/SchoolCourseCatalog/HS-English/FRHS-Course-Catalog-English.pdf'
export const departments = [...new Set(COURSES.map((c) => c.department))]
export const courseBundles = (id: string) => BUNDLES.filter((b) => b.courseIds.includes(id))
