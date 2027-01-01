# Shrink to the size budget

Spec: ../specs/images.md
Depends on: foundation-01

## Outcome
A photo picked in the browser is re-encoded smaller until it fits a per-role byte budget: about 32 KB for a standard image and about 64 KB for the main image. The budget policy and the target-dimension maths are pure domain code; the `Image`/`Canvas` encoder is a thin browser wrapper in the app layer, so no DOM or canvas API sits inside `src/domain`.

## First test (write it red first)
In a Vitest node test with an injected fake encoder, a 3 MB source image is run through the shrink loop and the returned result is at most 32 KB, with the encoder called in a descending quality/scale sequence.

## Acceptance criteria
- [ ] Pure domain policy in `src/domain/images/budget.ts`: `budgetForRole(role)` returns 32 * 1024 bytes for the standard roles (step, plating, original) and 64 * 1024 bytes for the main image. The role is accepted as a plain string union parameter (`main | step | plating | original`) whose names match the body image roles defined in `recipe-model-02`, so this module needs no import from that schema and stays pure.
- [ ] The same domain module holds the pure target-dimension and step maths: given width, height and a scale factor it returns integer dimensions, never upscales, and never reduces the long edge below a readable floor of 800 px while quality steps are still available. The stated policy is quality first, dimensions second: quality ladder 0.82, 0.72, 0.62, 0.5, then scale ladder 1.0, 0.85, 0.7 with the 800 px long-edge floor.
- [ ] The encoder is injected as a small interface `encode({ width, height, quality }): Promise<{ bytes: number }>`, so tests never need a browser, a canvas or real JPEG bytes. `src/domain` imports no React, Supabase, DOM, canvas or storage API.
- [ ] The browser encoder wrapper lives in `src/app/images/shrink.ts` and owns `Image`, `<canvas>`, `canvas.toBlob` and the JPEG/WebP choice. It is driven by the pure loop and adds no budget decisions of its own.
- [ ] The loop returns the first candidate at or under the budget, makes at most a small fixed number of attempts (8), and keeps the smallest candidate it produced so a nearly-in-budget result is still usable.
- [ ] If no candidate reaches the budget the function fails clearly with a typed error naming the role, the budget and the smallest size reached, so the caller can show a plain message instead of uploading something oversized.
- [ ] Tests assert `output.bytes <= budget` and assert the encoder call sequence deterministically, using a mocked encoder and a smooth synthetic source image; no test demands an exact byte count from random noise.
- [ ] The budget map is one exported constant, so raising the budget for original notebook photos (handwriting, revisited by the photo-import work) is a one-line change.

- [ ] The browser shrink entry point accepts optional budget overrides `{ maxBytes?: number, maxDimension?: number }` defaulting to the role budget (pure budget policy resolves explicit overrides when supplied), so photo-import review originals can pass a handwriting-legible budget without writing a second encoder

## Likely files
- src/domain/images/budget.ts
- src/domain/images/budget.test.ts
- src/app/images/shrink.ts
- src/app/images/shrink.test.ts

## Estimate
About 170 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
