# YKCaptures

Build the experience around the photographs. Visitors should be able to find an event, view a frame, save favorites and see which downloads require a password. Booking and contact stay available alongside browsing.

Keep Yevin's headline, personal introduction, View Work and Book Coverage on the homepage. The featured photograph sits alongside the introduction on desktop and follows it on small screens. Keep the initial image, album link and caption in index.html in sync with the first frame in app.js.

## Visual language

- [styles.css](styles.css) owns color, spacing, type, navigation and motion. Use warm cream on ink, gold for the brand dot, current location and primary action, and cyan for keyboard focus. Keep the original image colors. Use contrast behind overlaid text only when required.
- Use Fraunces for the main editorial headings and Space Grotesk for controls and descriptions. Keep headings short enough to survive narrow screens and large text. Use the eight spacing steps from 4 to 48 px. Keep inline labels closer than separate actions.
- [portfolio.css](portfolio.css) owns the featured carousel, archive filters and covers. Set each crop for landscape and portrait. Start on Bixby and rotate every six seconds while visible. Keep the album link, arrows and pause control available. Start paused with reduced motion and stop on keyboard entry.
- [downloads.css](downloads.css) owns galleries, selections and the viewer. Preserve photo proportions as images load. Keep the photo button and favorite button separate. Expose loading, error, empty and selected states through text or accessible names.
- Aim for 44 px touch targets. Keep the current page indicator and keyboard focus distinct. At 640 px and below keep the primary navigation in one row and move social links after the content. Allow forms to stack and photo rows to reflow. Keep arrow-key navigation, focus return and Escape in dialogs.
- Motion is feedback. A short damped slide identifies a new featured title. Favoriting a photo gives a single settling response. Respect reduced motion and allow rapid repeated input. Keep the photos themselves stable.

## Publishing checks

Use the complete album tree. Run `node verify-albums.mjs` before publishing. Preserve existing numbered paths, record duplicate IDs under `duplicateOf` in [data.js](data.js) and keep distinct edits and separate exposures. A cover is display art. Exclude it from the numbered photo count. Use the same visible IDs for grids, selections and ZIPs. Check protected downloads separately. Keep unapproved outtakes, source originals, account details and private access links outside this repository.

Preview over local HTTP. Check the homepage, archive, a large gallery, phone viewer, About and Contact at 320, 390, 820 and 1440 px. Open screenshots. Inspect type wrapping, focal points, sticky controls and the final row. Test navigation, filters, keyboard, reduced motion and a small ZIP. Use mock submissions. Confirm the published HTML and resource versions after a release.
