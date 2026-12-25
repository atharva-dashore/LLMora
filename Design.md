# Design

## Idea: falling light
Every opening is built from tall columns of green light that step down from left to right, like a bill coming down. The light carries the result. On the landing page the columns move when the visitor changes the setup, and on a shared report they show how much of that team's bill is left.

Atharva rejected the first design (flat yellow with black type) as too generic and gave tasteskill.dev as the reference. We took its principles: a full-width gradient, a floating header, large tight type, the product in a thick frame, and visuals on lit panels. The colours, the falling columns, the demo and the copy are our own.

## Rules
- **Light means savings.** A report with little to save gets a plain white panel.
- **The working product is the picture.** The demo, charts and prices come from the real engine. There are no stock photos.
- **Lime marks the main action or amount on dark areas.** On light areas the main button is near black.
- **A coral line crosses out an old price** and has no other use. Errors use a darker red with text.
- **White text stays on the dark part of the light.** Text near the bright part sits on its own dark strip.
- **Invented content is labelled**, such as the mock quotes.

## Tokens (`src/app/globals.css`)
| Token | Value | Use |
|---|---|---|
| `page` | #f3f5ec | Page background, and where the light ends |
| `surface` | #ffffff | Cards |
| `ink` | #08160f | Text |
| `muted` | #52615a | Secondary text |
| `night` | #05130e | Dark panels, main buttons, footer |
| `dusk` | #0b2219 | Second dark level |
| `leaf` | #08754b | Savings amounts and focus rings |
| `lime` | #c9f26b | Main action and amount on dark areas |
| `mint` | #e2f5d0 | Tags, guessed values, notes |
| `pen` | #ff7a5c | The line through an old price |
| `error` | #b3261e | Error text and borders |

## Type
Figtree for text and headings, set tight at large sizes. Geist Mono for prices in lists. Both are hosted with the site.

## Shared parts
- `LightBars` and `src/lib/light.ts`: the columns, and their heights from the share of the bill that is left. `ogLight.tsx` draws the same for preview images
- `LiveHero`: the opening demo with four example workloads
- `Amount`: money that counts to its new value
- `.sheet` (white card), `.bezel` (glass frame), `.control`, `.button`, `Segmented`, `.tag`, `.struck`
- `SavingsSteps`: dark is what is still paid, green is what a step removes
- `ShareCard`: the same content as the preview image

## Motion
The light settles when a page opens, then moves only when a number changes. Amounts count and bars slide to new values. Buttons shrink slightly when pressed. Nothing fades in on scroll. With reduced motion turned on, the light, bars and amounts change at once.

## Checks
- Controls are at least 44px tall, with visible keyboard focus and a skip link
- Checked at 1512px and 390px wide
