# Quiz Forge Franklin High School grades 9–12 library — revised design

Status: scope approved by the user on December 9, 2026; implementation in progress.

## Existing work completed

The member-code fix is deployed to Whop (build apbu_g3uPlRhJizj5n) and pushed to GitHub (commit a0ce81f). It recognizes the actual Quiz Forge product and excludes the archived access product. The two-use code allowance is unchanged; checkout prices have not been changed.

## Learning experience

Navigation: Library → Subject → Course → Topic → Study guide / Practice.
Each course also has a cumulative test with selectable topics. Every topic has a stable URL, prerequisites, learning objectives, a genuine guide, worked examples, and questions with explanations. Search and filters cover subject, course, topic, and activity type. Grade bands describe typical placement, not mandatory grade assignments.

Retain the Quiz Forge graph-paper visual identity, Lexend type, green accents, and light/dark themes. Make the subject index calm and scannable; use a sticky contents rail on desktop and a collapsible contents menu on mobile. Show real reading-time and question counts, not invented page counts. Topic cards indicate availability and saved progress. Do not sell unfinished content.

## Course coverage proposal

Confirmed curriculum: Franklin High School, Elk Grove, California, grades 9–12. Use the official 2026–27 Franklin course catalog (220 course entries across 10 departments) as the course inventory, with course codes and a coverage ledger tying each objective to a guide section and assessed questions. Offerings vary by school; catalog inclusion is not a claim that every EGUSD campus offers the course. This is independent study material, not an official district product.

### Mathematics

- **Integrated Math 1:** quantities and units; expressions; equations and inequalities; function notation, domain and range; linear functions and graphs; systems; arithmetic and geometric sequences; exponential models; descriptive statistics and scatterplots; transformations; congruence and coordinate reasoning.
- **Integrated Math 2:** real and complex numbers; exponent rules and radicals; polynomial operations; factoring; quadratic equations and functions; completing the square; transformations of functions; similarity; right triangles and trigonometry; circles; area and volume; conditional probability and independence.
- **Integrated Math 3:** polynomial functions and zeros; rational expressions, equations and functions; radical functions; inverse functions; exponential and logarithmic equations; periodic functions and unit-circle trigonometry; trigonometric identities and equations; modeling; sampling, inference and study design; geometric applications.
- **Precalculus:** function composition and inverses; advanced polynomial and rational models; exponential and logarithmic models; unit-circle and analytic trigonometry; vectors; parametric and polar representations; conics; sequences and series; introductory limits.
- **Calculus:** limits and continuity; derivatives and rules; implicit differentiation; related rates; optimization; motion; antiderivatives; definite integrals; the fundamental theorem; substitution; area and volume; introductory differential equations. Mark this as an advanced course, not universal grade-12 content.
- **Statistics:** distributions; measures of center and spread; bivariate data and regression; probability; random variables; binomial and normal models; sampling; confidence intervals; hypothesis testing; experimental design and statistical interpretation.

Use EGUSD Mathematics I, II and III course names and distinguish the school’s honors, accelerated and AP pathways. Shared objectives reuse reviewed content, while course-specific depth remains explicit.

### Sciences

- **Biology:** scientific investigation; chemistry of life; macromolecules and enzymes; cell structures; membrane transport; ATP and energy; cellular respiration; fermentation; photosynthesis; cell cycle and mitosis; meiosis; Mendelian and non-Mendelian genetics; DNA replication; gene expression; biotechnology; evolution; classification; ecology; population dynamics; human body systems and homeostasis.
- **Chemistry:** measurement and uncertainty; matter and mixtures; atomic structure; electron configuration; periodic trends; bonding; molecular geometry; naming compounds; reactions; moles and stoichiometry; gases; intermolecular forces; solutions; thermochemistry; kinetics; equilibrium; acids and bases; oxidation/reduction; nuclear chemistry; introductory organic chemistry.
- **Physics:** units and vectors; one- and two-dimensional motion; forces and Newton's laws; circular motion and gravitation; work and energy; momentum; rotational motion; thermal physics; oscillations; waves and sound; electrostatics; circuits; magnetism; optics; introductory modern physics.
- **Earth and environmental science:** Earth's structure; plate tectonics; rocks and geologic time; natural hazards; water systems; atmosphere and weather; climate; astronomy; ecosystems and biodiversity; resource use; pollution; energy resources; evaluating environmental evidence.

### Humanities

- **English 9–12:** close reading; central ideas and textual evidence; inference; vocabulary in context; grammar and sentence structure; literary elements; poetry and drama; rhetoric; argument and counterargument; narrative, informative and argumentative writing; research and source credibility; citation and plagiarism; revision; speaking and presentation. Use original or public-domain passages with grade-appropriate complexity.
- **World history:** historical evidence and chronology; major civilizations and belief systems; trade and cultural exchange; Renaissance and Reformation; exploration and colonialism; revolutions; industrialization; imperialism; world wars; decolonization; Cold War; globalization.
- **US history:** Indigenous societies and colonization; founding and Constitution; expansion; slavery, Civil War and Reconstruction; industrialization; Progressive Era; world wars; Great Depression; civil rights; Cold War; contemporary historical analysis.
- **Civics and economics:** constitutional principles; branches and checks and balances; federalism; civil liberties and rights; elections and participation; media literacy; supply and demand; market structures; macroeconomic indicators; fiscal and monetary policy; trade; financial literacy concepts.

Include World Languages, Visual and Performing Arts, Career Technical Education, Health, Physical Education, Technology, English Learner courses, academic support and other departments listed in the official district catalog. For performance-based courses, provide knowledge checks and practice rubrics without claiming a quiz replaces a lab, performance, supervised practical assessment or required class participation.

## Guide format

Each guide contains an overview, prerequisites, objectives, a selectable section outline, plain-language explanation with correct terminology, worked examples, relevant diagrams, common mistakes, a short reference sheet, retrieval checks, and a linked topic test. Students can select sections to study and print a clean version. User-provided text is retained as source material, then edited for scientific accuracy and web readability.

The supplied cellular-respiration/photosynthesis guide becomes a substantial biology unit with subtopics for ATP, glycolysis, pyruvate oxidation, Krebs cycle, oxidative phosphorylation, fermentation, chloroplast structure, light reactions, Calvin cycle, and comparison questions. Explain modern ATP estimates and textbook conventions; correct the implication that bond breaking alone releases energy. Remove the dated test deadline. Do not teach lactate as a simple cause of muscle soreness.

## Practice engine

Topic tests and cumulative course tests share a question bank and engine. Students choose coverage, question count, and practice or timed-test mode. Practice mode offers feedback after checking; test mode withholds solutions until submission. Shuffle question order and choice order while preserving answer identity. Support unanswered questions, flagged questions, review navigation, results by topic, explanations, and retry-missed-only sessions. Resume an interrupted attempt from local storage; distinguish device-local progress from account-synced unlocks.

Question formats: multiple choice, numeric answers with explicit units and tolerance, fractions where supported, graph interpretation, and short-answer prompts with a rubric/model answer. Do not claim automatic essay grading. Every answer requires an independently checked rationale; varying numbers alone does not create adequate topic coverage.

## Math tools

Provide functional coordinate graphs with axes, labels, grid, adjustable window, reset, and keyboard-operable controls. Topic-specific explorers cover lines and slope, systems intersections, quadratic transformations, exponential/logarithmic behavior, trigonometric graphs, and data plots. Geometry figures support labeled dimensions. Numerical tables provide an accessible alternative to each interactive graph.

Use a restricted math parser rather than evaluating arbitrary JavaScript. Define domain handling, discontinuities, units, radians/degrees, tolerance rules and rounding in both tools and explanations. Test vertical lines, asymptotes, off-screen points, invalid expressions, negative values, and mobile controls. Where students plot points or adjust a line, grade the underlying coordinates/parameters rather than screenshot similarity.

## Access and existing purchases

Keep the public biology test available. Preserve server-side authorization and existing permanent unlock records. Do not expose gated guides or answer banks in public JavaScript bundles.

Confirmed price: **$5 one-time per topic study guide, including its matching practice test**. A single bundle ID and entitlement unlock both pages. Topic selection inside a purchased bundle never causes a second charge. New course-wide tests draw from the student's unlocked topic bundles and label the actual coverage; they do not claim to be full-course assessments when only some topics are available.

Retain current membership eligibility and the two-use code allowance. Proposed code behavior: one redemption unlocks one complete $5 bundle. Preserve existing guide/test purchases and code unlocks by mapping them to the relevant new bundles, without taking away access or charging twice. Keep the existing free biology practice test free.

New paid bundles require real Whop product/variant IDs and a verified $5 checkout. Do not reuse the nonexistent legacy library product/plan IDs. Publishing a title alone does not make it purchasable: the guide, matching test, answer explanations, access check and checkout must all pass before sale.

## Build sequence

1. Record the Franklin 2026–27 course inventory and topic coverage ledger, then establish bundle-level content and entitlement contracts.
2. Build subject/course/topic navigation, guide reader, quiz engine and math graph tools. Complete the supplied biology unit and representative Math 1 units end-to-end to validate the engine.
3. Author and review remaining mathematics, then science, then humanities content against the coverage ledger. This ordering does not reduce the requested scope.
4. Replace placeholders and inaccurate advertised counts, preserve existing links and unlocks, and add coverage selectors throughout.
5. Run content integrity checks, question-answer validation, scoring/state tests, graph tests, authorization tests, mobile/desktop keyboard browser checks and production build/typecheck.
6. Publish verified content, verify production navigation and access, and sync the source to GitHub. Report delivered coverage precisely; do not call the entire curriculum complete while units remain unreviewed.

## Acceptance criteria

- Every advertised available topic opens a complete guide and working practice set.
- Course/topic selections actually constrain the questions and guide sections shown.
- Math graphs and numeric grading work with documented tolerances and domains.
- Scoring, answer shuffling, topic breakdowns, retry-missed and resume are consistent.
- Signed-out, member, nonmember, staff and previously unlocked cases are tested.
- Actual question counts and coverage are generated from content data.
- Content is reviewed for accuracy, age-appropriate explanations and source rights.
- No new broken purchase links, placeholder paid pages, secret exposure or cross-user unlocks.

## Reference baseline

- Franklin official 2026–27 course catalog: https://www.egusd.net/_global-documents/SchoolCourseCatalog/HS-English/FRHS-Course-Catalog-English.pdf

- Official EGUSD 2026–27 course descriptions: https://www.egusd.net/_global-documents/CourseCatalog/HS/EGUSD_HS_Course_Catalog_English.pdf
- EGUSD catalog directory and school-availability guidance: https://www.egusd.net/District/Academics/Course-Catalogs/index.html

- Common Core mathematics pathways: https://www.thecorestandards.org/Math/Content/note-on-courses-transitions/courses-transitions/
- NGSS topic organization: https://www.nextgenscience.org/overview-topics
- ATP chemistry reference: https://openstax.org/books/biology-2e/pages/6-4-atp-adenosine-triphosphate
- Respiration yield reference: https://en.khanacademy.org/science/ap-biology/cellular-energetics/cellular-respiration-ap/a/oxidative-phosphorylation-etc

## Confirmed direction

Curriculum, Franklin school scope, topic-level $5 bundles and continued implementation are confirmed by the user. School-specific pacing and teacher-created materials can be added as supplied; district course descriptions do not establish every classroom assignment or exam.
