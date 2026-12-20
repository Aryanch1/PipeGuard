# PipeGuard Design

Daily app 37, 2026-12-20. Winter pipe freeze prevention companion.

## Identity (distinct from the previous app)

Previous app: sky, lavender and mint aurora, Fraunces serif display, top
segmented tabs, circular dial hero, stacked sheet cards, rising bubbles
refresh.

PipeGuard: "warm house, cold night".

- Palette: deep ink navy #14213D, copper #C96F2E, amber #E9A13B on warm
  off-white #FBF3E8. Frost blue #7FB3D5 is only the cold signal (freeze
  line, icicle, droplet), never decoration.
- Display font: Space Grotesk 700 (@expo-google-fonts/space-grotesk),
  a technical grotesque that reads like a gauge label. Previous app used
  Fraunces serif.
- Navigation: flat labeled bottom dock with a top rule and a navy active
  pill behind the icon. Not a floating pill, not top segmented tabs.
- Hero: vertical thermometer column. A tall glass tube, copper column
  rising with the overnight low, frost freeze line at 32F, tick labels
  50F, 32F freeze, 0F, round bulb with a snow glyph, big temp number and
  risk score beside it. Previous app hero was a circular ring dial.
- Plan: vertical timeline with numbered navy nodes on a copper rail and
  a "when" label per step. Checklist stays a tick list under it.
- Cards: white sheets on a copper under-sheet; glass hero card uses the
  two layer blur structure (outer shadow, inner overflow hidden clip).
- Refresh motif: an icicle that stretches and melts into a falling
  droplet, wired to the header button on web and pull to refresh native.
- Motion: Reanimated springs for press (scale 0.95 with overshoot
  settle), chip pop on select, staggered card rises, gentle bulb float,
  haptics on primary actions and selection.
- Responsive: 600 foldable folded widens the column, 840 tablet and
  foldable unfolded switches Check to two panes (thermometer and inputs
  left, protection choices and actions right), 1280 desktop centers a
  1120 shell. Checked widths are listed in the run report.

## Screen inventory and flow

1. Splash: warm off-white, copper pipe and droplet mark.
2. Welcome gate: mark, headline "Small steps. No burst pipes.", exactly
   four options: Continue with Google, Create account, Log in (with
   Forgot password), Continue without an account (guest, this visit
   only). Disclaimer at the foot.
3. Check (home): thermometer hero with score, band, headline, summary
   and window of concern; home name, overnight low and hours below
   freezing steppers, pipe location chips; insulation, heating,
   occupancy, drip and shutoff chips; See tonight's action plan primary
   CTA, Save this home secondary with in place confirmation; how the
   score works; disclaimer. Reuse banner appears when a saved home or
   history entry is loaded, naming what loaded.
4. Plan: smaller thermometer, headline, window and check guidance;
   timeline of ordered actions with when labels; per location checklist
   with count and completion note; Ask the coach, detail link, back.
5. Detail: thermometer, band pill, factor table (what added risk, what
   removed it, signed points), full input table, top three risk
   reducers, back to plan.
6. Coach: kind chips (plain words plan, family or landlord note, tonight
   checklist), optional note, Write it for me with bouncing dots while
   waiting, DEMO or LIVE badge on the result, tips; ask a question box
   with the same badge treatment. DEMO note explains the backend.
7. Homes: saved home cards with risk score, band pill, summary line,
   Use this home and delete; history list with one tap reuse and clear;
   empty states with a next step button.
8. Settings: profile card (picture, name edit, email, sign in method,
   password reset, sign out) or guest account card routing to Welcome;
   your homes card with fresh start; history with reuse and clear; help
   and about with version from app config; bottom dock.
9. Help: plain answers list, disclaimer, back button.
10. States: empty saved homes, empty history, checklist complete,
    saved confirmation, reuse banner, coach busy dots, account errors
    on Welcome, guest note. No screen is an afterthought.

Flow: Welcome gate, then Check. Check to Plan to Coach or Detail.
Homes loads a saved check back into Check with a banner. Settings is
reachable from every header gear and returns through the dock.

## Tokens

- Color variables mirror lib/theme.ts palette exactly.
- Type scale: display 36/50 Space Grotesk, thermometer number 64,
  title 23, subtitle 17 bold, body 15, caption 12, label 11 tracked.
- Radii: cards 30, sheets 38, pills fully round, inputs 16.
- Spacing: 8 point grid, 18 to 36 page padding by breakpoint.
- Components: primary gradient pill (navy, copper), ghost glass pill,
  selector chip with filled selected state, circular stepper buttons,
  glass card, sheet card, band pill, badge, thermometer, icicle refresh,
  bottom dock, timeline node.

## Per screen quality and distinctness (vs previous app)

Scored against the 8 shared premium rules and one question: could this
screen be mistaken for the previous app?

- Welcome: quality 8/10, distinct 9/10. Warm ground, navy and copper,
  pipe mark and grotesque headline replace the aurora and serif.
- Check: quality 9/10, distinct 10/10. Vertical thermometer column and
  bottom dock share nothing with the circular dial and top tabs.
- Plan: quality 9/10, distinct 9/10. Timeline rail with when labels is
  a new structure; previous plan was stacked numbered cards.
- Detail: quality 8/10, distinct 8/10. Signed factor table is new;
  input table pattern is shared but recolored and retyped.
- Coach: quality 8/10, distinct 7/10. Same proven coach layout, new
  palette, type, dock and copy; honest DEMO and LIVE badges kept.
- Homes: quality 8/10, distinct 8/10. Risk scores and band pills in
  copper and navy; card pattern intentionally familiar for reuse speed.
- Settings: quality 8/10, distinct 7/10. Standard account surface,
  warm identity and bottom dock carry the difference.
- Help: quality 8/10, distinct 7/10. Plain answers, new identity.

No screen could be mistaken for the previous app: palette, display
font, navigation chrome, hero geometry and refresh motif all changed.

## Figma

Design file "PipeGuard, Daily App": https://www.figma.com/design/0P73fBmYjr9R9oe96J0jtD
Tokens and Components page (5 color variables, type and radii notes,
button, chips, sheet card and bottom dock components) plus a Screens
page with 8 frames in flow order: Welcome, Check, Plan, Detail, Coach,
Homes, Settings, Help.
