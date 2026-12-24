<p align="center">
  <img src="assets/images/icon-rounded.png" alt="Midas logo" width="120" />
</p>

<h1 align="center">Midas (Perps trading)</h1>

<p align="center">
  Mobile client for a perpetual-futures exchange · Expo + React Native
  <br />
  <a href="https://github.com/AKjangid99/perps-test"><strong>Backend repo →</strong></a>
</p>

---

A dark, exchange-style trading app with four tabs: **Markets**, **Trade**, **Portfolio** and **Account**. It talks to the [backend](https://github.com/AKjangid99/perps-test) over REST (auth, orders, balances, candles, depth) and a WebSocket (live trades and order-book updates). Guests can browse; trading needs a sign-in.

<p>
  <img src="demoImg/markets.png" alt="Markets" width="200" />
  <img src="demoImg/trade.png" alt="Trade" width="200" />
  <img src="demoImg/long_shot.png" alt="Order form" width="200" />
  <img src="demoImg/protfolio.png" alt="Portfolio" width="200" />
</p>

## Architecture

```mermaid
flowchart TB
    subgraph UI["Screens (app/, components/)"]
        direction LR
        Markets[Markets] ~~~ Trade["Trade<br/>chart · order form · book"] ~~~ Portfolio[Portfolio] ~~~ Account[Account]
    end

    subgraph State["State (contexts/, hooks/)"]
        direction LR
        Auth[AuthProvider] ~~~ MarketsCtx[MarketsProvider] ~~~ PortfolioCtx[PortfolioProvider] ~~~ Hooks["useCandles · useOrderBook"]
    end

    subgraph Lib["Services (lib/)"]
        direction LR
        API["api.ts<br/>REST + bearer token"] ~~~ WS["ws.ts<br/>shared socket, auto-reconnect"]
    end

    subgraph Backend["Backend: AKjangid99/perps-test"]
        direction LR
        HTTP["backend :3000"] <--> Redis[("Redis streams")]
        Engine["matching engine"] <--> Redis
        WSS["ws_gateway :8080"] <--> Redis
        Redis --> DB[("TimescaleDB")]
    end

    UI --> State
    State --> API & WS
    API <-->|HTTP| HTTP
    WS <-->|WebSocket| WSS
```

- **`lib/api.ts`** is the only REST client. It attaches the token, signs you out on a 401, and normalises responses (string → number, `long/short` ↔ `buy/sell`).
- **`lib/ws.ts`** keeps one socket for the whole app, counts subscribers per symbol, and reconnects with backoff.
- **`MarketsProvider`** loads the markets and their 24h stats, then streams live prices. **`PortfolioProvider`** holds the balance, positions, orders and fills, and polls every 10s while a portfolio screen is open.
- **`useCandles`** builds the live candle from trades. **`useOrderBook`** keeps the book in sync from a snapshot plus sequenced updates.

## Flows

### User journey

```mermaid
flowchart LR
    M[Markets] -->|tap market| T[Trade]
    T -->|tap Trade| S{Signed in?}
    S -->|no| L[Login] --> T
    S -->|yes| F[Order form] -->|submit| P[Portfolio]
    P -->|cancel order| P
```

### Placing an order

```mermaid
sequenceDiagram
    actor User
    participant Form as OrderForm
    participant PF as PortfolioProvider
    participant BE as Backend

    User->>Form: side, type, price, qty, leverage
    Form->>PF: placeOrder()
    PF->>BE: POST /createorder
    BE-->>PF: { orderId, fills }
    PF-->>Form: filled qty + avg price → toast
    PF->>BE: refresh balance, positions, orders, fills
    loop every 10s on Portfolio / Account
        PF->>BE: poll
        PF-->>User: "Order filled" toast for newly filled orders
    end
```

### Live order book

```mermaid
sequenceDiagram
    participant Hook as useOrderBook
    participant WS as ws.ts
    participant BE as Backend

    Hook->>WS: subscribe(symbol)
    Hook->>BE: POST /getdepth → snapshot + seq
    BE-->>WS: orderbook deltas
    WS-->>Hook: apply deltas newer than seq
    Note over WS,Hook: On reconnect: resubscribe and fetch a fresh snapshot
```

## Run it locally

**Prerequisites:** Node 20+, [Bun](https://bun.sh) 1.3+, Docker, and Xcode or Android Studio (or just a browser / [Expo Go](https://expo.dev/go)).

### 1. Backend

```bash
git clone https://github.com/AKjangid99/perps-test.git && cd perps-test
docker compose up -d                          # TimescaleDB + Redis
for s in backend engin db_poller price_feeder ws_gateway; do cp -n apps/$s/.env.example apps/$s/.env; done
bun install
(cd apps/db && bunx prisma generate && bunx prisma migrate deploy)
docker exec -i perps-timescaledb psql -U postgres -d perps < apps/db/timescale/candles_1m.sql
bun run dev                                   # REST on :3000, WebSocket on :8080
```

Set `JWT_SECRET` in `apps/backend/.env` to any value. To make the market move, run the bot in another terminal: `cd apps/mock_trader && bun start`.

### 2. App

```bash
git clone https://github.com/AKjangid99/perps_Mobile.git && cd perps_Mobile
npm install
cp .env.example .env
npx expo start            # press i (iOS), a (Android), w (web), or scan the QR code
```

`.env` defaults to `localhost`, which works for the iOS simulator and the web. Use `10.0.2.2` on the Android emulator, or your computer's LAN IP on a physical phone. Restart Expo after you change it.

Then sign up, deposit from **Account**, and place an order from **Trade**.

| Command | What it does |
| --- | --- |
| `npm run ios` / `android` / `web` | Build and run on a platform |
| `npx expo start -c` | Start with a cleared cache |
| `npm run lint` | Lint |
| `node scripts/sync-chart-bundle.js` | Regenerate the chart bundle |

## Project structure

```
app/            Routes: root stack, login modal, (tabs)/ Markets · Trade · Portfolio · Account
components/     Screen UI; chart/ wraps lightweight-charts (WebView on native, direct on web)
contexts/       auth, markets, portfolio, toast
hooks/          use-candles, use-orderbook, use-storage-state, …
lib/            api (REST), ws (WebSocket), config, types, portfolio maths, format
theme/          Colours and fonts
```

## Tech stack

Expo 54 · React Native 0.81 · React 19 · Expo Router 6 · lightweight-charts 5 · Reanimated · Gesture Handler · expo-secure-store

`components/chart/lightweightChartsBundle.ts` is generated by `postinstall`, so don't edit it by hand.
