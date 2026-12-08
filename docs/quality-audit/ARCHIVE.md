# Historical visual audit archive

The retired contact sheets and visual-fix screenshots are preserved at the [immutable pre-cleanup commit](https://github.com/groovster-ui/groovster/tree/7d10c59541b9bed4b8bf1f494a7695e9131c254d/docs/quality-audit). No Git history was rewritten. The current JSON report, referenced images and the button contact sheets used by regression tests remain in the checkout.

Retired 412 images (42621977 bytes). Restore individual files with `git restore --source=7d10c59541b9bed4b8bf1f494a7695e9131c254d -- <path>`.

New exhaustive screenshot runs should be saved outside the working tree; use `node scripts/component-coverage.mjs /tmp/groovster-coverage`. Keep machine-readable results and approved representative baselines in Git.
