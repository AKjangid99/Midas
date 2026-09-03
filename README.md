# perps_FE

A mobile-first perpetual-futures trading UI built with [Expo](https://expo.dev) and [Expo Router](https://docs.expo.dev/router/introduction). It ships four screens — **Markets**, **Trade**, **Positions** and **Account** — wrapped in a flat, dark, exchange-style theme, with a real candlestick chart powered by [`lightweight-charts`](https://github.com/tradingview/lightweight-charts).

The app runs entirely on **mock data** (see [`data/`](data)) — there is no backend wired up yet. It's a front-end reference / prototype for a perps exchange client.

> Screenshots below are from the iOS simulator (iPhone 17 Pro) and live in [`assets/images/`](assets/images).

## Screens

### Markets

The landing tab. A `FlatList` of perp and spot markets, each row showing the token badge, pair, max leverage, 24h volume, an inline sparkline of recent price action, the last price and 24h change. Rows animate in with Reanimated, support pull-to-refresh, and tapping one routes to the Trade screen for that symbol. Search, filter chips (All / Favorites / Perps / Spot / Gainers / Losers), a sort bar and a board-summary header are all built and present in the source, currently commented out in [`app/(tabs)/index.tsx`](app/(tabs)/index.tsx).

<img src="assets/images/Simulator%20Screenshot%20-%20iPhone%2017%20Pro%20-%202026-09-03%20at%2011.13.02.png" alt="Markets screen" width="250" />

### Trade

A full-height candlestick + volume chart with pan, pinch-zoom and a scrub crosshair. Above the chart floats a readout of identity and price that swaps to a live OHLC legend while scrubbing; timeframe pills (`1H` / `4H` / `1D` / `1W`) switch the series. The **Trade** button opens the order form as a bottom sheet — Limit / Market toggle, price and quantity inputs, quick-size chips, a computed order value and a Buy/Sell action.

<img src="assets/images/Simulator%20Screenshot%20-%20iPhone%2017%20Pro%20-%202026-09-03%20at%2010.49.51.png" alt="Trade screen with order form" width="250" />

### Positions

The portfolio tab. A summary card totals account equity, unrealised PnL, margin used, notional and free margin across open positions. Below, a segmented control switches between **Positions** (long/short cards with entry, mark, liquidation price, margin and funding, plus a Close action), **Orders** (open orders with cancel) and **Fills** (executed trades).

<img src="assets/images/Simulator%20Screenshot%20-%20iPhone%2017%20Pro%20-%202026-09-03%20at%2001.42.14.png" alt="Positions screen" width="250" />

### Account

Identity header (username, shortened wallet address, VIP tier), a total-account-value card with Deposit / Withdraw / Transfer actions, a margin-health meter, a per-asset balances list, 30-day trading stats, recent transfers and a settings list.

<img src="assets/images/Simulator%20Screenshot%20-%20iPhone%2017%20Pro%20-%202026-09-03%20at%2010.50.28.png" alt="Account screen" width="250" />

## Project structure

```
app/                     Expo Router routes (file-based)
  _layout.tsx            Root stack; pins navigation chrome to the dark theme
  (tabs)/
    _layout.tsx          Bottom tab bar (Markets, Trade, Positions, Account)
    index.tsx            Markets
    trade.tsx            Trade
    positions.tsx        Positions / portfolio
    account.tsx          Account
  login.tsx, modal.tsx   Scaffolded, not currently in the active flow

components/              Screen building blocks
  priceChart.tsx         Native chrome around the chart (readout, OHLC, timeframes)
  orderForm.tsx          Order entry bottom sheet
  market_rows.tsx        Market list row
  sparkline.tsx          Inline row sparkline
  positionCard.tsx, openOrders.tsx, fillRow.tsx, balanceRow.tsx, marketHeader.tsx
  orderBook.tsx
  chart/                 lightweight-charts integration (see below)
  ui/                    Icon + collapsible primitives

data/                   Mock data + helpers (markets, candles, orders, positions, account)
hooks/                  Color-scheme, theme-color and persisted-storage hooks
theme/theme.ts          Color palette and fonts
contexts/auth.tsx       Session context (currently disabled in the root layout)
scripts/                sync-chart-bundle.js, reset-project.js
assets/images/          Icons, splash art and the screenshots above
```

## The chart

Candles, volume, pan, pinch-zoom and the crosshair come from `lightweight-charts`, integrated with a platform split so the same `<ChartHost>` API works everywhere:

- **Native** ([`components/chart/chartHost.tsx`](components/chart/chartHost.tsx)) renders the chart inside a `react-native-webview`. The library is inlined as an HTML string ([`chartHtml.ts`](components/chart/chartHtml.ts) + [`lightweightChartsBundle.ts`](components/chart/lightweightChartsBundle.ts)); data and commands are injected over the WebView bridge and crosshair/range events come back as JSON messages.
- **Web** ([`components/chart/chartHost.web.tsx`](components/chart/chartHost.web.tsx)) imports `lightweight-charts` directly and drives the chart API in-process.

Shared chart styling lives in [`chartOptions.ts`](components/chart/chartOptions.ts) and the handle/prop types in [`types.ts`](components/chart/types.ts).

`lightweightChartsBundle.ts` is a **generated file** — do not edit it by hand. The [`scripts/sync-chart-bundle.js`](scripts/sync-chart-bundle.js) script reads the standalone production build from `node_modules` and rewrites it as an escaped TypeScript string. It runs automatically on `postinstall`; regenerate it manually with:

```bash
node scripts/sync-chart-bundle.js
```

## Get started

1. Install dependencies (this also syncs the chart bundle via `postinstall`):

   ```bash
   npm install
   ```

2. Start the app:

   ```bash
   npx expo start
   ```

   Then open it in a [development build](https://docs.expo.dev/develop/development-builds/introduction/), the [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/), the [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/), or [Expo Go](https://expo.dev/go). Platform shortcuts are also available:

   ```bash
   npm run ios       # or: android, web
   npm run lint
   ```

## Tech stack

- **Expo** `~54` with the new architecture and React Compiler enabled
- **React Native** `0.81` / **React** `19`
- **Expo Router** `~6` for file-based, typed routes
- **lightweight-charts** `^5` for candlesticks and volume
- **react-native-reanimated** + **react-native-gesture-handler** for animation and gestures
- **react-native-webview** to host the chart on native
- **expo-secure-store** for the (scaffolded) session persistence

## Notes

- The UI is **dark-only** by design; the navigation chrome in [`app/_layout.tsx`](app/_layout.tsx) is pinned to a dark theme so light backgrounds never bleed through.
- Authentication ([`contexts/auth.tsx`](contexts/auth.tsx), [`app/login.tsx`](app/login.tsx)) is scaffolded but commented out — the app currently opens straight into the tabs.
- All figures (prices, balances, PnL, positions) are illustrative mock data.
</content>
