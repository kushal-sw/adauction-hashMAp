# AdAuction Deck — Product Requirements Document

> **Project:** PS #53 — Automated Online Advertising Control Panel  
> **Stack:** React + Vite, Tailwind CSS, shadcn/ui, Recharts, React Flow  
> **Target:** Semester 2 DSA Project — ITM Skills University  
> **Author:** Kush  

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Project Structure](#3-project-structure)
4. [Design System](#4-design-system)
5. [Phase 1 — Foundation & Layout](#phase-1--foundation--layout)
6. [Phase 2 — Core DSA Features (a–d)](#phase-2--core-dsa-features-ad)
7. [Phase 3 — Advanced DSA Features (e–h)](#phase-3--advanced-dsa-features-eh)
8. [Phase 4 — Unique Feature: Live RTB Auction Simulator](#phase-4--unique-feature-live-rtb-auction-simulator)
9. [Phase 5 — Polish & Final Touches](#phase-5--polish--final-touches)
10. [DSA Concepts Reference](#10-dsa-concepts-reference)
11. [Sample Data](#11-sample-data)

---

## 1. Project Overview

AdAuction Deck is a React-based control panel that simulates the backend systems of a **programmatic advertising (Real-Time Bidding) platform**. It visualizes 8 DSA-backed features that power how ads are bought, delivered, and optimized — plus one unique interactive feature that ties them all together.

### Problem Statement Summary
Build a control panel for running automated online advertising campaigns. It must show available ad spaces, track spending, and sort campaigns by performance.

### Must-Have Features (from PS)
| ID | Feature Name | DSA Concept |
|----|-------------|-------------|
| a | Ad Slot Map | Hash Map |
| b | Spending Limit History (Undo) | Stack |
| c | Bid Request Queue | Queue |
| d | Audience Match Checker | Hash Set |
| e | Profitability Sorter | Heap / Sorting |
| f | Publisher Link Hub | Linked List |
| g | Fastest Delivery Route | Graph + Dijkstra's |
| h | Ad Image Storage Balancer | Consistent Hashing |
| ★ | Live RTB Auction Simulator | Priority Queue + All Above |

---

## 2. Tech Stack

```
React 18 + Vite
Tailwind CSS v3
shadcn/ui (Card, Badge, Button, Table, Input, Tabs, Toast)
Recharts (bar charts, line charts for auction viz)
React Flow (graph visualization for Dijkstra's feature)
Lucide React (icons)
```

### Install Commands
```bash
npm create vite@latest adauction-deck -- --template react
cd adauction-deck
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npx shadcn-ui@latest init
npm install recharts
npm install @xyflow/react
npm install lucide-react
```

---

## 3. Project Structure

```
adauction-deck/
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   │   ├── TopBar.jsx           # Top header with project title
│   │   │   └── Layout.jsx           # Root layout wrapper
│   │   ├── features/
│   │   │   ├── AdSlotMap.jsx        # Feature A
│   │   │   ├── SpendingHistory.jsx  # Feature B
│   │   │   ├── BidRequestQueue.jsx  # Feature C
│   │   │   ├── AudienceChecker.jsx  # Feature D
│   │   │   ├── ProfitabilitySorter.jsx # Feature E
│   │   │   ├── PublisherLinkHub.jsx # Feature F
│   │   │   ├── DeliveryRoute.jsx    # Feature G
│   │   │   └── ImageBalancer.jsx    # Feature H
│   │   ├── simulator/
│   │   │   ├── AuctionSimulator.jsx # Unique Feature ★
│   │   │   ├── BidderCard.jsx       # Individual bidder UI
│   │   │   └── AuctionLog.jsx       # Live auction event log
│   │   └── ui/                      # shadcn components (auto-generated)
│   ├── utils/
│   │   ├── stack.js                 # Stack implementation
│   │   ├── queue.js                 # Queue implementation
│   │   ├── linkedList.js            # Linked List implementation
│   │   ├── dijkstra.js              # Dijkstra's algorithm
│   │   ├── consistentHash.js        # Consistent hashing logic
│   │   └── priorityQueue.js         # Min/Max heap for auction
│   ├── data/
│   │   └── mockData.js              # All seed/sample data
│   ├── hooks/
│   │   └── useAuction.js            # useReducer hook for simulator
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## 4. Design System

### Color Palette
```
Background:     #0A0A0F  (near-black, main bg)
Surface:        #12121A  (card bg)
Surface-2:      #1A1A26  (elevated card)
Border:         #2A2A3D  (subtle borders)
Accent:         #6366F1  (indigo — primary CTA, highlights)
Accent-dim:     #4F46E5  (hover state)
Green:          #22C55E  (win / success)
Red:            #EF4444  (loss / danger)
Amber:          #F59E0B  (warning / queue)
Text-primary:   #F1F5F9
Text-secondary: #94A3B8
Text-muted:     #475569
```

### Typography
```
Font: Inter (Google Fonts)
Display: 24px / 600
Heading: 18px / 500
Body: 14px / 400
Mono (data/numbers): font-mono, 13px
```

### Component Conventions
- All feature panels live inside a `<Card>` with a header showing the feature name + DSA concept badge
- DSA badge format: e.g. `[Stack]`, `[Queue]`, `[Heap]` — shown in top-right of each card
- Empty states always show a description + action button, never just blank
- All interactive buttons show immediate visual feedback (loading state or result)

---

## Phase 1 — Foundation & Layout

**Goal:** Get the shell of the app running with navigation and routing.

### Tasks

#### 1.1 — Vite + Tailwind + shadcn Setup
- Init project with Vite React template
- Configure Tailwind with the custom color palette above in `tailwind.config.js`
- Init shadcn/ui with dark theme
- Set `index.css` background to `#0A0A0F`

#### 1.2 — Layout Component
Build `Layout.jsx` with:
- Fixed left sidebar (240px wide)
- Main content area (remaining width, scrollable)
- Top bar with app name "AdAuction Deck" + a pulsing green dot labeled "System Live"

#### 1.3 — Sidebar Navigation
Build `Sidebar.jsx` with links to all 9 sections:
```
Dashboard (overview of all features)
─────────────────
Ad Slot Map
Spending History
Bid Queue
Audience Checker
Profitability Sorter
Publisher Hub
Delivery Route
Image Balancer
─────────────────
★ Auction Simulator
```
- Active link highlighted with accent color left border
- Each link has a Lucide icon

#### 1.4 — Dashboard / Home Page
A grid of 8 mini-cards — one per feature — each showing:
- Feature name
- DSA concept used (as a badge)
- One-line description
- "Open" button linking to that feature

#### 1.5 — Routing
Use React Router v6. Routes:
```
/                     → Dashboard
/ad-slot-map          → Feature A
/spending-history     → Feature B
/bid-queue            → Feature C
/audience-checker     → Feature D
/profitability-sorter → Feature E
/publisher-hub        → Feature F
/delivery-route       → Feature G
/image-balancer       → Feature H
/simulator            → ★ Auction Simulator
```

**Deliverable:** App runs, all routes navigate correctly, sidebar works, design tokens applied.

---

## Phase 2 — Core DSA Features (a–d)

### Feature A — Ad Slot Map
**Route:** `/ad-slot-map`  
**DSA:** Hash Map (`new Map()`)  
**File:** `src/components/features/AdSlotMap.jsx`

**What it does:** Displays all available ad slots across websites. Each slot is stored in a Map keyed by slot ID.

**UI:**
- Search bar to look up a slot by ID (O(1) Map lookup — show lookup time in UI)
- Grid of slot cards showing: Site name, Slot ID, Size (e.g. 728x90), Status (Available / Occupied), CPM price
- "Add Slot" form: input site name, size, CPM → adds to Map → updates grid instantly
- "Remove Slot" button on each card → deletes from Map
- Stats bar at top: Total Slots, Available, Occupied, Avg CPM

**Data Shape:**
```js
Map {
  "slot_001" => { site: "TechBlog.com", size: "728x90", status: "available", cpm: 2.40 },
  "slot_002" => { site: "NewsPortal.in", size: "300x250", status: "occupied", cpm: 1.80 },
  ...
}
```

**DSA Note to display in UI:** "Map provides O(1) average-case lookup, insert, and delete."

---

### Feature B — Spending Limit History (Undo)
**Route:** `/spending-history`  
**DSA:** Stack  
**File:** `src/components/features/SpendingHistory.jsx`  
**Utils:** `src/utils/stack.js`

**What it does:** Every time a daily budget is changed, push the old value onto a stack. Undo reverts to the previous value.

**`stack.js` implementation:**
```js
class Stack {
  constructor() { this.items = []; }
  push(item) { this.items.push(item); }
  pop() { return this.items.pop(); }
  peek() { return this.items[this.items.length - 1]; }
  isEmpty() { return this.items.length === 0; }
  size() { return this.items.length; }
}
export default Stack;
```

**UI:**
- Current budget display (large number, prominent)
- Input field + "Update Budget" button → pushes old value to stack
- "Undo" button → pops from stack, restores previous value (disabled if stack empty)
- History log: visual stack showing all past values, newest on top
  - Each entry shows: value, timestamp, a "↓ pushed" label
  - Top item glows to indicate it's what Undo will restore
- Stack depth counter: "3 changes tracked"

**DSA Note:** "Stack (LIFO) — last change is always the first to be undone."

---

### Feature C — Bid Request Queue
**Route:** `/bid-queue`  
**DSA:** Queue  
**File:** `src/components/features/BidRequestQueue.jsx`  
**Utils:** `src/utils/queue.js`

**What it does:** Simulates incoming bid requests from browsers, processed in FIFO order.

**`queue.js` implementation:**
```js
class Queue {
  constructor() { this.items = []; }
  enqueue(item) { this.items.push(item); }
  dequeue() { return this.items.shift(); }
  front() { return this.items[0]; }
  isEmpty() { return this.items.length === 0; }
  size() { return this.items.length; }
}
export default Queue;
```

**UI:**
- "Simulate Incoming Request" button → enqueues a random bid request
- "Process Next" button → dequeues front item, shows it as "Processing..."
- "Auto Mode" toggle → uses setInterval (every 1.5s) to auto-enqueue and auto-process
- Queue visualized as a horizontal row of cards, left = front (next to process), right = back (newest)
- Processed requests log below: shows last 10 processed with timestamp
- Stats: Queue length, Total processed, Avg wait time

**Bid Request Shape:**
```js
{ id: "req_abc", site: "NewsPortal.in", userId: "usr_123", timestamp: Date.now(), bidFloor: 1.20 }
```

**DSA Note:** "Queue (FIFO) — first browser to request an ad slot gets processed first."

---

### Feature D — Audience Match Checker
**Route:** `/audience-checker`  
**DSA:** Hash Set  
**File:** `src/components/features/AudienceChecker.jsx`

**What it does:** Given a target audience definition (a Set of traits), instantly checks if a user's profile matches.

**UI:**
- Left panel: "Target Audience" — a Set of tags (e.g. `tech-enthusiast`, `age-25-34`, `india`, `mobile-user`). User can add/remove tags.
- Right panel: "User Profile" — input traits for a simulated user (comma-separated or tag input)
- "Check Match" button → computes Set intersection → shows match percentage + matched/unmatched traits
- Result banner: MATCH (green) / PARTIAL MATCH (amber) / NO MATCH (red)
- Match threshold slider: "Require X% overlap to qualify"
- Speed display: "Checked in 0.02ms" (use `performance.now()`)

**DSA Note:** "Set intersection — each lookup is O(1). Matching 1000 traits takes the same time as matching 10."

---

## Phase 3 — Advanced DSA Features (e–h)

### Feature E — Profitability Sorter
**Route:** `/profitability-sorter`  
**DSA:** Heap / Comparison Sort  
**File:** `src/components/features/ProfitabilitySorter.jsx`  
**Utils:** `src/utils/priorityQueue.js` (reuse for max-heap)

**What it does:** Ranks ad campaigns by Revenue Per Mille (RPM = revenue / impressions * 1000).

**UI:**
- Table of 8–10 campaigns: Name, Impressions, Revenue, RPM (calculated), Status
- "Sort by RPM" button → runs heap sort, animates rows reordering
- Sort order toggle: High → Low / Low → High
- Top campaign highlighted with a gold crown badge
- Recharts bar chart below the table showing RPM per campaign (animated on sort)
- "Add Campaign" form: name, impressions, revenue → inserts into heap → re-renders table

**RPM Formula:**
```js
const rpm = (revenue / impressions) * 1000;
```

**DSA Note:** "Max-Heap extracts the highest-RPM campaign in O(log n). Sorting all = O(n log n)."

---

### Feature F — Publisher Link Hub
**Route:** `/publisher-hub`  
**DSA:** Doubly Linked List  
**File:** `src/components/features/PublisherLinkHub.jsx`  
**Utils:** `src/utils/linkedList.js`

**What it does:** A registry of publisher websites stored as a linked list. Users can add, remove, and traverse publishers.

**`linkedList.js` — implement DoublyLinkedList with:**
```js
// Node: { data, next, prev }
// Methods: append(data), prepend(data), delete(data), traverse(), findByName(name)
```

**UI:**
- Visual chain: publishers rendered as connected boxes with arrows showing next/prev links
- "Add Publisher" form: name, URL, country, monthly traffic → appends to list
- "Remove" button on each node → deletes from list, arrows re-connect
- "Search Publisher" → traverses list, highlights matching node
- Traversal animation: "Walk List" button → highlights each node one by one with 400ms delay
- List stats: Total publishers, Head node, Tail node

**Publisher Shape:**
```js
{ name: "TechBlog.com", url: "https://techblog.com", country: "India", traffic: "2.4M/mo" }
```

**DSA Note:** "Linked List — O(1) insert at head/tail, O(n) search. No index-based access."

---

### Feature G — Fastest Delivery Route
**Route:** `/delivery-route`  
**DSA:** Graph + Dijkstra's Algorithm  
**File:** `src/components/features/DeliveryRoute.jsx`  
**Utils:** `src/utils/dijkstra.js`

**What it does:** Models a network of CDN nodes. Finds the shortest (fastest) path for an ad to travel from the ad server to the user's browser.

**Graph Setup (hardcoded initial graph):**
```js
// Nodes: AdServer, CDN-Mumbai, CDN-Delhi, CDN-Chennai, CDN-Hyderabad, UserBrowser
// Edges with latency weights (ms):
// AdServer → CDN-Mumbai: 5ms
// AdServer → CDN-Delhi: 8ms
// CDN-Mumbai → CDN-Chennai: 3ms
// CDN-Mumbai → UserBrowser: 12ms
// CDN-Delhi → CDN-Hyderabad: 4ms
// CDN-Hyderabad → UserBrowser: 6ms
// CDN-Chennai → UserBrowser: 9ms
```

**`dijkstra.js`:**
```js
// Input: adjacency list (graph), source node, target node
// Output: { path: [...nodes], totalCost: ms }
// Implement with a simple priority queue (min-heap or sorted array)
export function dijkstra(graph, source, target) { ... }
```

**UI (use React Flow `@xyflow/react`):**
- Graph rendered with React Flow — nodes are CDN locations, edges labeled with latency
- "Find Fastest Route" button → runs Dijkstra's → highlights shortest path edges in green
- Shortest path shown as text: `AdServer → CDN-Mumbai → CDN-Chennai → UserBrowser (20ms)`
- "Add Edge" form: node A, node B, latency → adds edge to graph → React Flow updates
- Step-through mode: "Next Step" button → shows Dijkstra's expanding one node at a time

**DSA Note:** "Dijkstra's — O((V + E) log V) with a min-heap. Guarantees shortest path in a weighted graph."

---

### Feature H — Ad Image Storage Balancer
**Route:** `/image-balancer`  
**DSA:** Consistent Hashing  
**File:** `src/components/features/ImageBalancer.jsx`  
**Utils:** `src/utils/consistentHash.js`

**What it does:** Distributes ad image files evenly across multiple servers using consistent hashing. Adding/removing a server only remaps a small portion of files.

**`consistentHash.js`:**
```js
// Hash ring with virtual nodes
// Methods:
//   addServer(name)       → places server on ring at multiple points
//   removeServer(name)    → removes server, remaps its files
//   getServer(fileKey)    → returns which server stores this file
//   getDistribution()     → returns count of files per server
```

**UI:**
- Visual hash ring (SVG circle with server nodes placed around it)
- List of 20 sample ad image files — each shows which server it maps to
- "Add Server" button → adds a new server node → show which files migrate (highlight in amber)
- "Remove Server" button → removes a server → show files that remapped (highlight in red)
- Distribution bar chart (Recharts): files per server — should stay roughly equal
- "Upload File" input → hash the filename → show which server it lands on with an animation

**DSA Note:** "Consistent Hashing — adding/removing 1 server only remaps ~1/N of keys. Regular hashing would remap everything."

---

## Phase 4 — Unique Feature: Live RTB Auction Simulator

**Route:** `/simulator`  
**DSA:** Priority Queue (Max-Heap) + integrates all 8 features  
**Files:** `src/components/simulator/`  
**Hook:** `src/hooks/useAuction.js`

### What It Does

User clicks **"Start Auction"** for a specific ad slot. 5–6 simulated advertisers compete by submitting bids. Bids arrive in real-time (staggered with setTimeout), get sorted by value using a max-heap priority queue, and a winner is declared. The entire system reacts — queue fills, spending history updates, slot map marks the slot as occupied.

### Auction Flow

```
1. User selects an Ad Slot from the Slot Map
2. User clicks "Start Auction"
3. System generates 5-6 bidders with random bid amounts
4. Bids arrive one-by-one (staggered 300–800ms apart via setTimeout)
5. Each arriving bid is inserted into the max-heap priority queue
6. Live bar chart updates as bids arrive
7. After all bids arrive → "Hammer Falls" animation (1.5s)
8. Winner = heap.extractMax() — highest bid wins
9. Winner's spending limit is deducted (Stack updated)
10. Slot status → Occupied in the Ad Slot Map
11. Auction log entry added
```

### `useAuction.js` — useReducer State Shape
```js
const initialState = {
  phase: "idle",          // idle | running | complete
  selectedSlot: null,
  bidders: [],            // [{ name, logo, budget, bid, status }]
  bidsReceived: [],       // bids that have arrived so far
  winner: null,
  auctionLog: [],         // history of past auctions
  heap: []                // internal max-heap array
}

// Actions:
// START_AUCTION, BID_RECEIVED, AUCTION_COMPLETE, RESET, SELECT_SLOT
```

### UI Layout

```
┌─────────────────────────────────────────────────────────────┐
│  AUCTION SIMULATOR                          [Start Auction]  │
├──────────────────────────┬──────────────────────────────────┤
│  Selected Ad Slot        │  Live Bid Chart (Recharts bar)   │
│  [slot card]             │  (bars grow as bids arrive)      │
│                          │                                   │
│  Bidders (6 cards)       │                                   │
│  ┌──────┐ ┌──────┐      │                                   │
│  │ 🏢   │ │ 🏢   │      │                                   │
│  │ $2.4 │ │ $1.9 │      │                                   │
│  └──────┘ └──────┘      │                                   │
│  [winner highlighted]    │                                   │
├──────────────────────────┴──────────────────────────────────┤
│  Auction Event Log (scrollable, real-time entries)           │
│  [12:04:01] Bid received from AdCorp — $2.40                │
│  [12:04:01] Bid received from MediaNet — $1.90              │
│  [12:04:03] 🏆 Winner: AdCorp at $2.40                     │
└─────────────────────────────────────────────────────────────┘
```

### Bidder Data (generate randomly each auction)
```js
const BIDDERS = [
  { name: "AdCorp", color: "#6366F1" },
  { name: "MediaNet", color: "#22C55E" },
  { name: "PixelBid", color: "#F59E0B" },
  { name: "NexusAds", color: "#EF4444" },
  { name: "BidStream", color: "#8B5CF6" },
  { name: "TradeDesk", color: "#06B6D4" },
]
// Random bid between $0.50 and $5.00 each auction
```

### Integration Checkpoints
- After winner declared → call `adSlotMap.setStatus(slotId, "occupied")`
- After winner declared → call `spendingStack.push(newBudget)` for winning bidder
- Auction count shown on Dashboard home page

---

## Phase 5 — Polish & Final Touches

### 5.1 — Dashboard Stats
Update home Dashboard to show live counts:
- Total ad slots, available slots
- Bid queue length
- Current budget (from stack peek)
- Last auction winner + winning bid
- Total publishers in linked list

### 5.2 — Global Toast Notifications
Use shadcn `<Toaster>` to show:
- "Bid request enqueued" when queue gets a new item
- "Budget updated — Undo available" when stack is pushed
- "Auction complete — [Winner] wins at $X.XX"

### 5.3 — Responsive Layout
- Sidebar collapses to icon-only on screens < 1024px
- All feature cards stack vertically on mobile

### 5.4 — DSA Info Panel
Each feature page has a collapsible "How it works" section at the bottom:
- Shows the actual DSA code from utils/
- Explains time complexity
- Explains why this DSA was chosen for this use case

### 5.5 — README
Write a `README.md` with:
- Project description
- How to run
- Feature list with DSA concepts
- Screenshots

---

## 10. DSA Concepts Reference

| Feature | DSA | Time Complexity | Key Operations |
|---------|-----|-----------------|----------------|
| Ad Slot Map | Hash Map | O(1) avg insert/lookup/delete | `map.set()`, `map.get()`, `map.delete()` |
| Spending History | Stack | O(1) push/pop | `push()`, `pop()`, `peek()` |
| Bid Queue | Queue | O(1) enqueue, O(n) dequeue (array.shift) | `enqueue()`, `dequeue()`, `front()` |
| Audience Checker | Hash Set | O(1) lookup, O(min(m,n)) intersection | `set.has()`, Set intersection |
| Profitability Sorter | Max-Heap | O(n log n) sort, O(log n) insert | heapify, extractMax |
| Publisher Hub | Doubly Linked List | O(1) insert head/tail, O(n) search | `append()`, `delete()`, `traverse()` |
| Delivery Route | Graph + Dijkstra's | O((V+E) log V) | adjacency list, min-heap |
| Image Balancer | Consistent Hashing | O(log n) lookup | hash ring, virtual nodes |
| Auction Simulator | Priority Queue | O(log n) insert, O(log n) extractMax | max-heap |

---

## 11. Sample Data

### Mock Ad Slots (seed for Map)
```js
export const mockSlots = [
  { id: "slot_001", site: "TechCrunch.in", size: "728x90", status: "available", cpm: 2.40 },
  { id: "slot_002", site: "NewsPortal.in", size: "300x250", status: "occupied", cpm: 1.80 },
  { id: "slot_003", site: "CricBuzz.com", size: "970x250", status: "available", cpm: 3.20 },
  { id: "slot_004", site: "Flipkart.com", size: "160x600", status: "available", cpm: 4.10 },
  { id: "slot_005", site: "NDTV.com", size: "300x600", status: "occupied", cpm: 2.90 },
  { id: "slot_006", site: "Zomato.com", size: "320x50", status: "available", cpm: 1.50 },
];
```

### Mock Campaigns (seed for Profitability Sorter)
```js
export const mockCampaigns = [
  { id: 1, name: "SummerSale", impressions: 120000, revenue: 480, status: "active" },
  { id: 2, name: "AppDownload", impressions: 85000, revenue: 595, status: "active" },
  { id: 3, name: "BrandAware", impressions: 200000, revenue: 300, status: "paused" },
  { id: 4, name: "RetargetCart", impressions: 45000, revenue: 360, status: "active" },
  { id: 5, name: "NewUserAcq", impressions: 95000, revenue: 190, status: "active" },
  { id: 6, name: "FestiveSale", impressions: 310000, revenue: 930, status: "active" },
];
```

### Mock Publishers (seed for Linked List)
```js
export const mockPublishers = [
  { name: "TechBlog.com", url: "https://techblog.com", country: "India", traffic: "2.4M/mo" },
  { name: "NewsToday.in", url: "https://newstoday.in", country: "India", traffic: "8.1M/mo" },
  { name: "GameZone.io", url: "https://gamezone.io", country: "Global", traffic: "5.6M/mo" },
  { name: "HealthHub.org", url: "https://healthhub.org", country: "India", traffic: "1.2M/mo" },
];
```

### Dijkstra Graph (adjacency list)
```js
export const cdnGraph = {
  "AdServer":       [["CDN-Mumbai", 5], ["CDN-Delhi", 8]],
  "CDN-Mumbai":     [["AdServer", 5], ["CDN-Chennai", 3], ["UserBrowser", 12]],
  "CDN-Delhi":      [["AdServer", 8], ["CDN-Hyderabad", 4]],
  "CDN-Chennai":    [["CDN-Mumbai", 3], ["UserBrowser", 9]],
  "CDN-Hyderabad":  [["CDN-Delhi", 4], ["UserBrowser", 6]],
  "UserBrowser":    [["CDN-Mumbai", 12], ["CDN-Chennai", 9], ["CDN-Hyderabad", 6]],
};
```

---

> **Build Order:** Phase 1 → 2 → 3 → 4 → 5  
> Complete each phase fully before moving to the next.  
> Each phase is independently deployable.  
> Test DSA utils in isolation before wiring to UI components.
