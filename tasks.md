# Active feature: Google Reviews

**Status:** Draft for the first manual review.  
**Spec:** [`specs/google-reviews.md`](specs/google-reviews.md)  
**Baseline:** This section already exists. Review what is there before proposing any changes.

## Tasks

- [ ] **T01 — Approve the spec.** Confirm the review count and sources, visual direction, and location filters.
- [ ] **T02 — Inspect the baseline.** Open `index.html` at `#reviews`. Review the relevant HTML, CSS, JavaScript, and the resulting browser layout with the owner.
- [ ] **T03 — Address any gaps.** For each issue found, propose a small diff and wait for line-by-line review and approval. Record “no changes needed” if the baseline meets the approved spec.
- [ ] **T04 — Verify the feature.** Run the test cases below and record the results.
- [ ] **T05 — Get final sign-off.** Record approval and any deferred items before ending the session.

## Important test cases

| ID | Check | Expected result | Result |
| --- | --- | --- | --- |
| R01 | Open the reviews section from `index.html`. | The section appears after **What we sell**. **All locations** is selected and the first review is shown. | Not run |
| R02 | Audit the review cards and their source listings. | At least 20 distinct, genuine reviews, each rated 4 or 5 stars. The baseline has five each from the Main Showroom, Krishna Palace branch, Sleek Studio, and Asian Paints Colourideas. Reviewer names, excerpts, ratings, and Google listing links correspond to their sources. | Not run |
| R03 | Select each location, then go back to **All locations**. | The selected button is clear, the carousel resets to the first review in the chosen set, and its counter matches that set. Reviews from other locations do not appear in the filtered stack. | Not run |
| R04 | Use **Previous** on the first review and **Next** on the last review. | Both wrap within the selected set. Only the front card is available for keyboard interaction. | Not run |
| R05 | Use Tab and Enter on filters, arrows, and the Google link. | Focus is visible, the controls work without a mouse, the review counter updates, and the link opens the correct Google listing. | Not run |
| R06 | Preview at desktop width and at 320 px and 390 px. | The ivory, charcoal, and gold styling fits the site; the front card is distinct from the layered cards behind it. Text and controls remain readable with no horizontal overflow. | Not run |
| R07 | Enable reduced motion; then check the page with JavaScript disabled. | Filters and arrows work without animated transitions in reduced-motion mode. Without JavaScript, the review text and source links remain available and inactive controls are hidden. | Not run |
| R08 | Check the console and try the existing showroom gallery. | There are no new errors, and the gallery still advances, reverses, and pauses. | Not run |

## Sign-off

- Approved patch(es) or baseline accepted: Pending
- Visual and functional approval: Pending
- Deferred work or next-feature decision: Pending
