# SLEEP ORTHO — Responsive Design Checklist

## Testing Breakpoints

### Desktop
- [ ] 1440px (ultrawide)
- [ ] 1280px (standard desktop)
- [ ] 1024px (small desktop/large tablet)

### Tablet
- [ ] 834px (iPad landscape)
- [ ] 768px (iPad portrait)

### Mobile
- [ ] 430px (modern flagship)
- [ ] 414px (iPhone Pro Max)
- [ ] 390px (iPhone 12/13/14)
- [ ] 375px (iPhone SE)
- [ ] 360px (Android)

---

## Core Pages Testing

### Homepage (/)
- [ ] Hero section properly scales
- [ ] Hero image responsive without overflow
- [ ] Scroll indicator visible and functional
- [ ] Category cards: 4 columns (desktop) → 2 (tablet) → 1 (mobile)
- [ ] Product grid: 4 columns (desktop) → 2 (tablet) → 2 (mobile)
- [ ] Text readable at all sizes
- [ ] CTAs have 44px minimum touch target
- [ ] "Sleep Better, Live Better" section spacing consistent
- [ ] Newsletter form usable on mobile
- [ ] Footer columns stack appropriately

### Products Collection (/mattresses)
- [ ] Filter sidebar: hidden on mobile, hamburger menu
- [ ] Filter drawer: smooth animation, no overflow
- [ ] Product grid responsive: 4→2→2 columns
- [ ] Filter buttons: readable, properly spaced
- [ ] Product cards: images scale, text doesn't wrap awkwardly
- [ ] Sort dropdown: accessible on mobile
- [ ] Pagination: touch-friendly buttons
- [ ] Mobile: no horizontal scrolling

### Product Detail Page (/mattresses/:slug)
- [ ] Image gallery: swipeable or thumbnails visible
- [ ] Left panel (images): full width on mobile
- [ ] Right panel (details): readable layout
- [ ] Size/firmness selectors: adequate spacing
- [ ] Add to cart button: full width on mobile (min 44px)
- [ ] Specs accordion: readable on all sizes
- [ ] Reviews section: card layout responsive
- [ ] Rating stars: visible and scalable

### Admin Dashboard (/admin)
- [ ] Sidebar: hidden on mobile, hamburger menu
- [ ] Stats cards: 4→2→1 columns
- [ ] Charts/tables: readable, don't overflow
- [ ] Mobile: card-based layout where needed
- [ ] Buttons: minimum 44px touch target
- [ ] Forms: inputs full width on mobile
- [ ] Tables: horizontal scroll only if absolutely necessary
- [ ] Navigation: accessible on all sizes

### Admin Products (/admin/products)
- [ ] Search input: full width on mobile
- [ ] Table: transforms to cards on mobile
- [ ] Action buttons: visible and usable
- [ ] Add Product button: accessible
- [ ] Status badges: readable at all sizes
- [ ] Filter controls: responsive layout

### Admin Reviews (/admin/reviews)
- [ ] Filter controls: responsive, not cramped
- [ ] Review table/cards: readable layout
- [ ] Rating display: visible and clear
- [ ] Action buttons: properly spaced
- [ ] Modal: centered and readable
- [ ] Textarea: appropriate size on mobile

### Contact Page (/contact)
- [ ] Form layout: single column on mobile
- [ ] Form inputs: full width, readable labels
- [ ] Contact info: readable and organized
- [ ] Submit button: full width on mobile
- [ ] Maps/iframe: responsive (if added later)

### FAQ Page (/faq)
- [ ] Accordion: full width, readable
- [ ] Question text: doesn't wrap awkwardly
- [ ] Expand/collapse: touch-friendly
- [ ] Answer text: readable font size
- [ ] Spacing: consistent at all sizes

---

## Component Testing

### Site Header
- [ ] Logo: visible and readable
- [ ] Navigation: desktop menu shows, mobile shows hamburger
- [ ] Search icon: responsive
- [ ] Cart/wishlist icons: visible with badge
- [ ] Mobile menu: smooth open/close
- [ ] No horizontal scrolling

### Site Footer
- [ ] Columns: 2 (tablet) → 1 (mobile)
- [ ] Links: readable and tappable
- [ ] Social icons: proper spacing
- [ ] Copyright text: readable
- [ ] Payment icons: visible

### Hero Carousel
- [ ] Image: full width, no overflow
- [ ] Text overlay: readable at all sizes
- [ ] Indicators: visible and tappable
- [ ] Navigation: accessible on mobile
- [ ] Autoplay: works smoothly

### Review Form
- [ ] Modal: doesn't exceed viewport
- [ ] Form: readable layout
- [ ] Star rating: touch-friendly
- [ ] Textarea: appropriate size
- [ ] Buttons: readable and tappable

### Product Card
- [ ] Image: proper aspect ratio
- [ ] Text: doesn't overflow
- [ ] Price: readable
- [ ] Rating: visible
- [ ] CTA button: tappable

---

## Typography Testing

### Font Sizes
- [ ] Headings: readable hierarchy maintained
- [ ] Body text: minimum 16px on mobile
- [ ] Small text: still readable (minimum 12px)
- [ ] Line height: adequate spacing (1.5x minimum)

### Font Scaling
- [ ] No text overflow
- [ ] Proper use of `clamp()` for fluid typography
- [ ] Headings don't break awkwardly
- [ ] Line lengths reasonable (40-80 characters ideally)

---

## Images & Media

### Responsive Images
- [ ] `sizes` attribute set correctly
- [ ] WebP/AVIF with fallbacks
- [ ] Lazy loading working
- [ ] Aspect ratios maintained
- [ ] No unexpected cropping

### Image Containers
- [ ] `aspect-ratio` CSS property used
- [ ] Images don't distort
- [ ] Container backgrounds visible during load
- [ ] No layout shift (CLS)

---

## Spacing & Layout

### Padding/Margins
- [ ] No hard-coded pixels that break at certain sizes
- [ ] Proper use of responsive spacing utilities
- [ ] Container widths appropriate per breakpoint
- [ ] Gutters between grid items consistent

### Grid Systems
- [ ] CSS Grid: responsive `grid-template-columns`
- [ ] Flexbox: wraps appropriately
- [ ] No fixed widths that overflow
- [ ] Gap/spacing scales with viewport

---

## Interactive Elements

### Buttons
- [ ] Minimum 44×44px touch target
- [ ] Adequate padding on mobile
- [ ] Click areas don't overlap
- [ ] Hover states work on desktop
- [ ] Active states clear

### Forms
- [ ] Inputs: full width on mobile
- [ ] Labels: visible and associated
- [ ] Checkboxes/radio buttons: large enough
- [ ] Placeholder text: visible
- [ ] Error messages: readable

### Modals/Drawers
- [ ] Width: doesn't exceed viewport
- [ ] Height: scrollable if needed
- [ ] Close button: accessible
- [ ] Centered properly
- [ ] Overlay: appropriate opacity

### Navigation
- [ ] Hamburger menu: clear visual indicator
- [ ] Menu drawer: full height, smooth animation
- [ ] Links: adequate spacing between items
- [ ] Active state: clear indication
- [ ] Keyboard accessible

---

## Performance Testing

### Mobile Performance
- [ ] Lighthouse score: 90+ (mobile)
- [ ] First Contentful Paint (FCP): < 1.8s
- [ ] Largest Contentful Paint (LCP): < 2.5s
- [ ] Cumulative Layout Shift (CLS): < 0.1
- [ ] Time to Interactive (TTI): < 3.8s

### Desktop Performance
- [ ] Lighthouse score: 95+ (desktop)
- [ ] Load time: < 2s
- [ ] No jank during scrolling
- [ ] Smooth animations (60fps)

---

## Accessibility Testing

### Mobile Accessibility
- [ ] Touch targets: 44×44px minimum
- [ ] No zoom disabled (remove `user-scalable=no`)
- [ ] Orientation: works in portrait AND landscape
- [ ] Contrast ratio: WCAG AA standard
- [ ] Color not sole distinguisher

### Keyboard Navigation
- [ ] Tab order: logical and visible
- [ ] Focus indicators: clear
- [ ] Modals: focus trap working
- [ ] Escape key: closes modals
- [ ] Enter key: activates buttons/links

### Screen Reader Testing
- [ ] Semantic HTML: proper heading hierarchy
- [ ] ARIA labels: where needed
- [ ] Alt text: all meaningful images
- [ ] Form associations: labels to inputs
- [ ] Skip links: if needed

---

## Browser Testing

### Desktop Browsers
- [ ] Chrome/Edge: latest version
- [ ] Firefox: latest version
- [ ] Safari: latest version
- [ ] Consistent rendering

### Mobile Browsers
- [ ] Chrome Mobile (Android)
- [ ] Safari Mobile (iOS)
- [ ] Firefox Mobile
- [ ] Samsung Internet

---

## Orientation Testing

### Portrait
- [ ] All content visible
- [ ] No horizontal scrolling
- [ ] Layout adapts properly

### Landscape
- [ ] Utilizes horizontal space
- [ ] Content doesn't overflow
- [ ] Navigation accessible
- [ ] Forms usable

---

## Edge Cases

### Very Small Screens (320px-360px)
- [ ] Text readable
- [ ] Buttons tappable
- [ ] No critical content hidden
- [ ] Horizontal scrolling only for horizontal tables

### Very Large Screens (2560px+)
- [ ] Content doesn't stretch awkwardly
- [ ] Line lengths reasonable
- [ ] Max-width containers working
- [ ] Spacing proportional

### Slow Networks
- [ ] Progressive enhancement working
- [ ] Lazy loading images
- [ ] Critical CSS loaded first
- [ ] Graceful degradation

---

## Common Issues Checklist

- [ ] Horizontal scrolling (unintended)
- [ ] Overlapping text
- [ ] Broken image layouts
- [ ] Unreadable small text
- [ ] Non-functional buttons
- [ ] Missing navigation on mobile
- [ ] Tables that don't scroll
- [ ] Fixed width sidebars
- [ ] Modals exceeding viewport
- [ ] Images not scaling
- [ ] Poor contrast ratios
- [ ] Non-tappable buttons
- [ ] Broken layouts in landscape
- [ ] Hidden important content
- [ ] Font sizes too small

---

## Responsive Testing Tools

- [ ] Chrome DevTools (device emulation)
- [ ] Firefox DevTools (responsive mode)
- [ ] Safari (actual device)
- [ ] BrowserStack (real device testing)
- [ ] Lighthouse (performance audit)
- [ ] WAVE (accessibility testing)
- [ ] axe DevTools (accessibility audit)

---

## Sign-Off

### Phase 16 Complete When:
- [ ] All pages tested at 5+ breakpoints
- [ ] No horizontal scrolling (except data tables)
- [ ] All buttons/links are 44×44px minimum
- [ ] Text is readable at smallest breakpoint
- [ ] Images responsive and properly scaled
- [ ] Mobile navigation working smoothly
- [ ] Forms fully functional on mobile
- [ ] Admin tables have mobile-friendly layout
- [ ] Performance: 90+ score on mobile, 95+ on desktop
- [ ] Accessibility: WCAG 2.1 AA compliant
- [ ] No console errors or warnings
- [ ] Tested on real devices (at least iOS/Android)

---

## Notes

Document any responsive design issues found:

**Issue 1**: [Description]
- **Breakpoint**: [Where it breaks]
- **Fix Applied**: [How it was fixed]
- **Status**: [Fixed/In Progress/Deferred]

---

Last Updated: August 19, 2026
Phase: 16 (Responsive Design Verification)
