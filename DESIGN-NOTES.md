# Design Notes – Munnar Stays UI

The look is warm and photo-first: an off-white "paper" page, sand coloured sections, one deep tea-green section, big photos with the text underneath, pill buttons and one accent colour (tea green `#1f6f50`).
It keeps the calm, simple feel of apple.com (lots of space, tight bold headlines) but uses warmer colours and real photos so it feels like a real homestay site.
No new npm packages. Bootstrap is only used for the grid, spacing and form layout. Everything visual is my own CSS.

## Where the CSS lives

| File | Type | What it styles |
|---|---|---|
| `client/src/index.css` | External CSS (imported in `main.jsx`) | Reset, variables, typography, buttons, forms, pills, nav, sections, footer, toasts, animation, media queries |
| `client/src/components/RoomCard.module.css` | CSS Module | Stay tile on the Rooms page (photo, badges, text under the photo) |
| `client/src/components/FilterPanel.module.css` | CSS Module | Sticky white filter bar |
| `client/src/pages/Home.module.css` | CSS Module | Photo hero, bento grid, tea-green story section, "Why book with us", winter photo band |
| `client/src/pages/RoomDetails.module.css` | CSS Module | Title, big photo, booking aside, price rows, reviews |
| `client/src/pages/MyBookings.module.css` | CSS Module | Booking cards |
| `client/src/pages/Auth.module.css` | CSS Module | Login + Register split card (one file shared by both pages) |
| `client/src/pages/Admin.module.css` | CSS Module | Segmented tabs, stat grid, tables |

`index.css` is split into numbered sections: 1 Reset, 2 Variables, 3 Typography, 4 Links and buttons, 5 Forms, 6 Pills and notices, 7 Nav, 8 Sections and page layout, 9 Footer, 10 Toasts, 11 Animations, 12 Media queries.

## Colour palette

| Name in CSS | Light | Dark mode | Used for |
|---|---|---|---|
| `--page` | `#faf8f3` | `#0e1210` | Page background (warm off-white) |
| `--surface` | `#ffffff` | `#171c19` | Booking card, filter bar, forms, stat cards |
| `--alt` | `#f2eee5` | `#131815` | Sand sections and footer |
| `--text` | `#1c211e` | `#eeebe4` | Main text |
| `--text-muted` | `#6b6e66` | `#a3a79f` | Secondary text |
| `--border` | `#e3ddd0` | `#2c332e` | Thin lines and card borders |
| `--accent` | `#1f6f50` | same | Buttons and links (the only accent) |
| `--night-bg` | `#15231c` | `#122019` | Deep tea-green section on Home |
| `--link-on-dark` | `hsl(150, 40%, 62%)` | – | Light green text on dark backgrounds |

## Syllabus topic → file → what it does

### HTML

| Topic | File | What it does |
|---|---|---|
| `<header>` + `<nav>` | `components/Navbar.jsx` | Site header with the main navigation |
| `<main>` | `App.jsx` | Wraps all the routes (page content) |
| `<section>` | `pages/Home.jsx`, `components/FilterPanel.jsx`, `pages/Admin.jsx` | Each band on Home, the filter bar, each admin tab |
| `<article>` | `components/RoomCard.jsx`, `pages/RoomDetails.jsx`, `pages/MyBookings.jsx` | One stay tile, the room info, each review, each booking card |
| `<aside>` | `pages/RoomDetails.jsx` | Booking form next to the room info |
| `<footer>` | `components/Footer.jsx`, `pages/MyBookings.jsx` | Site footer, and the bottom row of each booking card |
| `<figure>` + `<figcaption>` | `pages/Home.jsx` | The tea photo and its caption in the green section |
| Heading order | all pages | One `h1` per page → `h2` for sections → `h3` for tiles and reviews |
| `img` with `alt` | `Home.jsx`, `RoomCard.jsx`, `RoomDetails.jsx`, `Login.jsx` | Every photo has an alt that describes it. The winter band photo and admin thumbnails use `alt=""` because they are decoration / the name is right next to them |
| `label` + `htmlFor` | `FilterPanel.jsx`, `RoomDetails.jsx`, `Login.jsx`, `Register.jsx`, `Admin.jsx` | Every input has a label. The status dropdowns in the admin table use Bootstrap's `visually-hidden` label (read by screen readers only) |
| `<dl>`, `<time>` | `Home.jsx`, `MyBookings.jsx`, `RoomDetails.jsx` | "Good to know" list, label/value pairs on booking cards, review dates |

### Ways to apply CSS

| Topic | File | What it does |
|---|---|---|
| External CSS | `index.css` | Global design system, loaded once in `main.jsx` |
| CSS Modules | the 7 `.module.css` files | Class names are local to one component (`styles.tile` becomes a unique name) |
| Inline style (dynamic value only) | `Admin.jsx` | Bar width `style={{ width: \`${(count / max) * 100}%\` }}` |
| Inline style (dynamic value only) | `StarRating.jsx` | `cursor` is pointer only when stars are clickable |

### Selectors

| Topic | File | Example |
|---|---|---|
| Universal | `index.css` | `* { margin: 0; box-sizing: border-box; }` |
| Element | `index.css` | `img`, `ul`, `body`, `a` |
| Class | everywhere | `.pill-btn`, `.stay-grid`, `.hero-title` |
| Id | `index.css` | `#booking-panel { scroll-margin-top }` stops the sticky nav covering the form when "Check dates and book" scrolls to it |
| Group | `index.css` | `h1, h2, h3, h4 { … }` and the margin reset group |
| Attribute (for dark mode) | `index.css` | `[data-bs-theme="dark"] { … }` swaps the colour variables |

### Combinators

| Topic | File | Example and why |
|---|---|---|
| Descendant (space) | `index.css` | `.site-footer a`: every footer link is small and muted |
| Descendant (space) | `index.css` | `.section-night .eyebrow`: the small label turns light green on the dark section |
| Descendant (space) | `RoomCard.module.css` | `.tile:hover .image`: hovering a tile zooms its photo. `.soldOut .image` fades a sold-out photo |
| Descendant (space) | `Home.module.css` | `.tile:hover .tilePhoto img`: same zoom on the bento tiles |
| Child (`>`) | `index.css` | `.nav-links > li > a`: only the direct nav links |
| Child (`>`) | `MyBookings.module.css` | `.total > span`: the booking number next to the price is not bold |
| Adjacent sibling (`+`) | `index.css` | `.footer-legal li + li`: divider line before every footer link except the first |
| Adjacent sibling (`+`) | `RoomDetails.module.css` | `.priceRow + .priceRow`: thin line between price rows, none above the first |
| Adjacent sibling (`+`) | `index.css` | `.check-input:checked + .check-label`: label goes bold when the box is ticked |
| General sibling (`~`) | `index.css` | `.field-input.is-invalid ~ .field-error`: the error text only shows when its input is invalid |

### Box model and display

| Topic | File | Example |
|---|---|---|
| `box-sizing: border-box` | `index.css` | In the `*` reset, so padding and border stay inside the width |
| Padding / border / margin | `index.css` | `.field-input`: padding inside, 1px border, rounded corners |
| `display: block` | `index.css` | `img`, `.field-label`, `.pill-btn.full` |
| `display: inline` | `index.css` | `.footer-legal li` (links in one line), `.star` |
| `display: inline-block` | `index.css` | `.pill`, `.pill-btn` (padding works, still sits in a line) |
| `display: none` | `index.css`, `Auth.module.css`, `RoomDetails.module.css` | Menu button on desktop, menu on phones until opened, `.field-error`, login photo on phones, "Check dates and book" button on desktop |
| `display: flex` | `index.css`, modules | Nav bar, hero, filter bar, price rows, card footers |
| `display: grid` | `index.css`, modules | Stay grid, bento, story section, stat cards, login card, footer columns |

### Flexbox

| Property | File | Example |
|---|---|---|
| `flex-direction: column` | `index.css` | `.app-shell` keeps the footer at the bottom. The open phone menu stacks its links |
| `flex-direction: column` | `Home.module.css`, `RoomCard.module.css` | Tiles put the text under the photo. "Why book with us" turns from a row into a column on phones |
| `justify-content: space-between` | `index.css`, `RoomCard.module.css` | Logo left / menu right, name left / rating right, price left / button right |
| `align-items: flex-end` | `Home.module.css` | `.hero` pushes the headline to the bottom of the photo |
| `flex-wrap: wrap` | `FilterPanel.module.css` | Filter fields move to a new row when space runs out |
| `gap` | everywhere | Space between items without margins |

### Grid

| Property | File | Example |
|---|---|---|
| `grid-template-columns` with `fr` | `Home.module.css` | Bento: `1.5fr 1fr`. Story: `1fr 1.1fr` (photo + text) |
| `grid-template-columns` with `fr` | `RoomDetails.module.css` | `7fr 5fr`: room info wider than the booking form |
| `grid-template-columns` with `fr` | `Auth.module.css` | `1fr 1fr`: photo half and form half |
| `grid-template-columns` with `fr` | `index.css` | `.stay-grid` `repeat(3, 1fr)`, `.footer-grid` `repeat(3, 1fr)` |
| `grid-template-rows` | `Home.module.css` | Bento rows `290px 290px` |
| `grid-row` | `Home.module.css` | `.bigTile { grid-row: 1 / 3; }`: the top-rated stay fills both rows |

### Position and z-index

| Topic | File | Example |
|---|---|---|
| `sticky` | `index.css` | `.site-header` stays at the top while scrolling |
| `sticky` | `FilterPanel.module.css`, `RoomDetails.module.css` | Filter bar under the nav, booking card follows you down the room page |
| `relative` | `Home.module.css`, `RoomCard.module.css` | `.hero` and `.media` are the boxes the photo layers and badges are placed in |
| `absolute` | `Home.module.css` | Hero photo, dark RGBA layer and caption are stacked inside `.hero` |
| `absolute` | `RoomCard.module.css` | `.typeBadge` top-left, `.saveBtn` (wishlist) top-right of the photo |
| `fixed` | `index.css` | `.nav-menu.open`: the phone menu covers the screen under the nav |
| `z-index` | `index.css`, modules | Nav `1000`, phone menu `999`, filter bar `10`, hero text `1` (above the photo) |

### Colours and units

| Topic | File | Example |
|---|---|---|
| HEX | `index.css` | Whole palette in `:root` (see the table above) |
| RGBA | `index.css` | Nav background `rgba(250, 248, 243, 0.9)`, photo layer `rgba(12, 20, 16, 0.26)`, focus ring |
| RGBA | `RoomCard.module.css` | White badge `rgba(255, 255, 255, 0.9)`, dark Save button `rgba(28, 33, 30, 0.55)` |
| HSL | `index.css` | `--link-on-dark: hsl(150, 40%, 62%)`: lighter tea green that is readable on dark backgrounds |
| `rem` | everywhere | All font sizes |
| `px` | everywhere | Borders (`1px`), nav height (`48px`), radius (`16px`) |
| `%` | `index.css`, `Admin.jsx` | `.field-input { width: 100% }`, bar chart width |
| `vh` | `index.css`, `Home.module.css` | `.app-shell { min-height: 100vh }`, `.hero { height: 84vh }` (capped with `max-height`) |
| `vw` | `index.css` | `.nav-menu.open { width: 100vw }` |
| `fr` | Grid files above | Grid columns |
| `em` | `index.css` | `letter-spacing: -0.02em` on headings, `.pill-btn { padding: 0.6em 1.3em }` |

### Effects, pseudo-classes, animation

| Topic | File | Example |
|---|---|---|
| `box-shadow` (soft) | `index.css`, modules | `--shadow` on the filter bar, `--shadow-hover` on the booking card and on hovered photos |
| `:hover` | everywhere | Links underline, buttons darken, tile photos `transform: scale(1.03)` |
| `:focus` | `index.css` | `.field-input:focus`: accent border and soft green ring |
| `:active` | `index.css`, `RoomCard.module.css` | `.pill-btn:active { transform: scale(0.97) }`: the button "presses in" |
| `:checked` | `index.css` | "Show saved stays only" checkbox label turns bold |
| `:visited` | `index.css` | `.site-footer a:visited` keeps the same colour instead of browser purple |
| Extra pseudo-classes | | `:focus-visible` (keyboard outline on buttons), `:disabled`, `:first-child` (first review) |
| `@keyframes` | `index.css` | `fadeUp` (opacity 0 → 1, translateY 24px → 0). Used by `.fade-up` on page load and `.reveal.is-visible` on scroll |
| `transition` | everywhere | Colour, shadow and zoom changes are smooth |

### Media queries (my breakpoints, no `clamp()`)

| Range | Main changes |
|---|---|
| `max-width: 480px` (mobile) | Hero title 2.25rem, sections 3.5rem padding, one stay per row, bento and story in one column, hero caption hidden, login form without the card box |
| `481px – 768px` (tablet) | Hero title 2.625rem, two stays per row, bento and story in one column |
| `max-width: 768px` | Nav links hide behind the "Menu" button, login photo hidden, footer columns go under the brand |
| `769px – 1024px` (laptop) | Hero title 3rem, two stays per row, bento rows 250px |
| `max-width: 1024px` | Room details in one column, filter bar and booking card stop being sticky |
| `1025px – 1200px` (desktop) | Hero title 3.25rem, page titles step down slightly |
| Above 1200px | Base sizes: hero 3.5rem, section titles 2.5rem |
| `prefers-reduced-motion` | Turns the fade animation off for people who disable motion |
| `print` | Hides nav, footer and buttons when printing My Bookings |

## Things I might be asked

- **How does dark mode work?** `ThemeContext` puts `data-bs-theme="dark"` on `<html>`. In `index.css`, `[data-bs-theme="dark"]` changes only the CSS variables (`--text`, `--page`, `--surface`…). Every rule uses the variables, so the layout never changes.
- **How is text placed on top of the hero photo?** `.hero` is `position: relative`. Inside it, the photo and a see-through RGBA layer are `position: absolute` and fill the box. The text has `position: relative` and `z-index: 1` so it sits above them. Flexbox (`align-items: flex-end`) pushes the text to the bottom.
- **What is still Bootstrap?** `container`, `row`, `col-*`, gutters (`g-3`), spacing (`mb-3`, `mt-4`…) and `visually-hidden`. No Bootstrap buttons, cards, navbar, badges, alerts or tables.
- **How does the scroll fade-in work?** `hooks/useReveal.js` is a custom hook. It uses `IntersectionObserver` to notice when a section enters the screen, then sets `visible` to true. The section gets the class `is-visible`, and the `fadeUp` keyframe runs once.
- **Why `.page { padding-top / padding-bottom }` and not the `padding` shorthand?** The shorthand would also reset the left/right padding that `.container` gives.
- **Why are there no icons or emojis?** Plain text labels ("Save", "Menu") and a thin accent line look calmer and need no icon library. Only the ★ rating star is kept.

## Photos

- `client/public/hero.jpg` is my own photo. `hero-web.jpg` is a 2000px copy (0.5 MB instead of 2.8 MB) made with macOS `sips`, used on Home and the login page.
- The room photos and the two extra photos are free photos from Unsplash (Unsplash License), saved in `client/public/images/` so the site also works offline:

| File | Used for | Unsplash photo ID |
|---|---|---|
| `images/stays/mist-valley-room.jpg` | Mist Valley Deluxe Room | `1582719478250-c89cae4dc85b` |
| `images/stays/tea-garden-hut.jpg` | Tea Garden Wooden Hut | `1587061949409-02df41d5e562` |
| `images/stays/skyline-pool-villa.jpg` | Skyline Pool Villa | `1582610116397-edb318620f90` |
| `images/stays/cloud-nine-suite.jpg` | Cloud Nine Family Suite | `1578683010236-d716f9a3f461` |
| `images/stays/cardamom-hill-cottage.jpg` | Cardamom Hill Cottage | `1542718610-a1d656d1884c` |
| `images/stays/backpacker-room.jpg` | Budget Backpacker Room | `1522771739844-6a9f6d5f14af` |
| `images/spiced-tea.jpg` | Home, tea-green section | `1571934811356-5cc061b6821f` |
| `images/misty-hills.jpg` | Home, winter photo band | `1470071459604-3b5ec3a7fe05` |
| `images/stays/kolukkumalai-sunrise-camp.jpg` | Kolukkumalai Sunrise Camp | `1510312305653-8ed496efae75` |
| `images/stays/pine-ridge-a-frame.jpg` | Pine Ridge A-Frame | `1525113990976-399835c43838` |
| `images/stays/rajamala-view-rooms.jpg` | Rajamala View Rooms | `1595526114035-0d45ed16cfbf` |
| `images/stays/kundala-lakeside-cottage.jpg` | Kundala Lakeside Cottage | `1518780664697-55e3ad937233` |
| `images/stays/old-munnar-bungalow.jpg` | Old Munnar Heritage Bungalow | `1475855581690-80accde3ae2b` |
| `images/stays/vattavada-farm-homestay.jpg` | Vattavada Farm Homestay | `1499916078039-922301b0eb9b` |
| `images/stays/marayoor-sandalwood-retreat.jpg` | Marayoor Sandalwood Retreat | `1449158743715-0a90ebb6d2d8` |
| `images/stays/kanthalloor-orchard-stay.jpg` | Kanthalloor Orchard Stay | `1502672260266-1c1ef2d93688` |
| `images/stays/mattupetty-road-rooms.jpg` | Mattupetty Road Rooms | `1512918728675-ed5a9ecdebfd` |
| `images/stays/devikulam-garden-suite.jpg` | Devikulam Garden Suite | `1590490360182-c33d57733427` |
| `images/stays/lockhart-gap-glass-villa.jpg` | Lockhart Gap Glass Villa | `1600585154340-be6161a56a0c` |
| `images/stays/anachal-spice-garden-villa.jpg` | Anachal Spice Garden Villa | `1564013799919-ab600027ffc6` |
| `images/stays/chinnakanal-lake-resort.jpg` | Chinnakanal Lake Resort | `1520250497591-112f2f40a3f4` |
| `images/stays/top-station-cliff-rooms.jpg` | Top Station Cliff Rooms | `1445019980597-93fa8acb246c` |
| `images/stays/munnar-town-central-hotel.jpg` | Munnar Town Central Hotel | `1631049307264-da0ec9d70304` |
| `images/stays/nallathanni-planters-room.jpg` | Nallathanni Planters Room | `1611892440504-42a792e24d32` |
| `images/stays/bison-valley-forest-camp.jpg` | Bison Valley Forest Camp | `1504280390367-361c6d9f38f4` |
| `images/stays/kallar-riverside-lodge.jpg` | Kallar Riverside Lodge | `1566073771259-6a8506099945` |
| `images/stays/suryanelli-trekkers-lodge.jpg` | Suryanelli Trekkers Lodge | `1478131143081-80f7f84ca84d` |
| `images/stays/chokramudi-spa-resort.jpg` | Chokramudi Spa Resort | `1529290130-4ca3753253ae` |

The 26 stays in `server/db.json` are sample data. Rooms 1–6 are the original ones (only their `image` field was changed). Rooms 7–26 are made-up stays with invented names, set in real places around Munnar (Kolukkumalai, Vattavada, Marayoor, Top Station…). They are not real hotels, and their prices and ratings are samples.

Not used on purpose: `clamp()`, `backdrop-filter`, `clip-path`, masks, CSS nesting, `@layer`, container queries, Tailwind, CSS-in-JS.
