# Feature spec: Google Reviews

**Status:** Draft for owner approval. This describes the current feature to be reviewed under the new workflow.

## Goal

Let visitors read genuine customer feedback from Heera Hardware's locations and open the corresponding Google listings for more reviews.

## Scope and visual direction

- Place **Customer reviews** after **What we sell** on the About Us page.
- Use the testimonial reference's layered-card layout: one readable feature card in front, with two offset cards behind it.
- Match the site's ivory, charcoal, and gold palette. Keep the handwritten **Testimonials** accent and the gold quote badge. Place location filters beside the cards on desktop and above them on narrow screens.
- Keep this feature local to `index.html`, the reviews styles in `style.css`, and the reviews behavior in `script.js`.
- A live Google feed, a review submission form, changes to other sections, and publishing the site are outside this feature.

## Content and sources

- Show at least **20 distinct reviews**, all rated **4 stars or higher**, across the four locations in the current section. The baseline contains five per location.
- Each card shows the reviewer's public display name, location, original rating, a faithful excerpt, and a link to that location on Google Maps. The selection is labeled as excerpts; it is not presented as the complete set or an overall rating.
- Use these Google Maps listings when checking branch attribution:
  - [Main Showroom](https://share.google/BhagJCU1RxVEwAsZg)
  - [Krishna Palace branch](https://share.google/lv0va0P6x2cPrjvVv)
  - [Sleek Studio](https://share.google/8g0lv6pZUejfdIwO9)
  - [Asian Paints Colourideas – Heera Trade Links](https://www.google.com/maps/search/?api=1&query=Asian+Paints+Colourideas+Heera+Trade+Links&query_place_id=ChIJfwL4eYPXuTsRa3TUokL2vK4)

## User flow and acceptance criteria

1. The section starts on **All locations** and shows the first review and the total for that selection.
2. Selecting a location shows only its reviews and starts at the first review in that location. The selected filter and count update together.
3. **Previous** and **Next** wrap within the current selection. The carousel waits for user input instead of rotating automatically.
4. The active review, filters, and arrows work with the keyboard, with visible focus. The cards behind the active review are decorative and cannot receive focus.
5. Desktop and mobile layouts keep ratings, review text, and controls legible. Reduced-motion preferences are respected, and review text and source links remain readable if JavaScript is unavailable.
6. The owner approves the design and the important checks in [`tasks.md`](../tasks.md) before this feature is closed.
