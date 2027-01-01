# QR codes on the printout

Spec: ../specs/printing.md
Depends on: printing-01

## Outcome
A printout can carry up to two small QR codes in its footer: a source QR for link-origin recipes, and a recipe QR that is switched off in the POC and appears only when the cook-log feature flag is enabled.

## First test (write it red first)
With the `cookLog` flag false, a link-origin recipe renders exactly one QR code (the source QR) and a manually typed recipe renders none; overriding the flag to true in the test adds the recipe QR encoding `/recipes/<id>?from=print`.

## Acceptance criteria
- [ ] `src/app/print/QrCode.tsx` renders an SVG QR code from a string using one small dependency (the `qrcode` npm package, added through the package manager). The matrix/SVG call is isolated in `src/app/print/qrEncode.ts` so a component test can assert the encoded text and the rendered `<svg>` element without snapshot files.
- [ ] SOURCE QR renders ONLY when the recipe origin is a link and a source URL exists (`origin.type` is the link/url origin type from `recipe-model-02` and the source URL is non-empty). A manually typed, pasted-text or photo recipe NEVER renders a source QR, asserted with an explicit manual-origin test.
- [ ] RECIPE QR renders ONLY when the `cookLog` flag in `src/app/config/features.ts` is true. The flag defaults to false in M4, so a POC printout shows NO recipe QR. Two tests prove it: flag false -> no recipe QR; flag overridden to true through the existing test override helper -> recipe QR present.
- [ ] The recipe QR encodes an absolute URL built from the current app origin plus the path `/recipes/<id>?from=print`, with NO `?v=saved` and NO `?review=1` parameter in the encoded text (asserted on the exact encoded string).
- [ ] Labels under the codes are "Source" and "Recipe (scan to open & log cook)". The recipe label renders only together with the recipe QR, so a POC printout never promises logging.
- [ ] The codes are 18 mm squares in the sheet footer (source bottom left, recipe bottom right, per P6), sized in mm so they print at a scannable size and fit without pushing the recipe onto a second page.
- [ ] The print settings card shows the P6 QR note row explaining that up to two small QR codes may appear, that the recipe QR needs the cook-log feature flag (off in the POC) and that the source QR appears only for link origins.
- [ ] The SVG prints black on white with no theme colour and no shadow, and is still present in the printed output.
- [ ] Scan-to-log behaviour when someone opens `?from=print` is out of scope and is owned later by `cook-log-and-reminders-05`; this ticket declares NO dependency on any cook-log ticket and reads the flag value only from `src/app/config/features.ts`.

## Likely files
- src/app/print/QrCode.tsx
- src/app/print/QrCode.test.tsx
- src/app/print/qrEncode.ts
- src/app/print/qrEncode.test.ts

## Estimate
About 160 lines. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
