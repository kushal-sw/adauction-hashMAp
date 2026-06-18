# 🚀 AdAuction Deck: Interactive DSA in AdTech

An interactive **Data Structures and Algorithms (DSA) demonstration web application** tailored for the AdTech industry. 
Learn and visualize how foundational computer science concepts power real-time bidding, ad serving, and budget management!

## ✨ Overview

AdAuction Deck bridges the gap between abstract DSA concepts and real-world AdTech engineering. It provides a suite of interactive visualizations that demonstrate how different data structures solve complex problems in digital advertising, such as real-time auctioning, network routing, and audience targeting.

## 🛠️ Tech Stack

- **Frontend Framework:** React 19 + Vite
- **Styling:** Tailwind CSS, shadcn/ui
- **Routing:** React Router v7
- **Animations:** GSAP, Tailwind Animate
- **Visualizations:** `@xyflow/react` (Node Graphs), Recharts (Charts)
- **3D/WebGL:** Three.js, OGL

## 🧠 Data Structures & Algorithms Featured

1. **Ad Slot Map (Hash Map)**: $O(1)$ tracking of advertisement real estate.
2. **Spending Limit History (Stack)**: LIFO stack to track and undo budget modifications.
3. **Bid Request Queue (Queue)**: FIFO processing of incoming ad traffic from browsers.
4. **Audience Match Checker (Hash Set)**: $O(\min(M,N))$ set intersection to verify target demographics.
5. **Profitability Sorter (Max-Heap & Heap Sort)**: $O(N \log N)$ campaign sorting by Revenue Per Mille (RPM).
6. **Publisher Link Hub (Doubly Linked List)**: Bidirectional $O(1)$ insertions for publisher domains.
7. **Delivery Route (Graph & Dijkstra)**: Shortest-path routing over CDN networks using visual node-based graphs.
8. **Image Balancer (Consistent Hashing)**: $O(\log N)$ creative asset distribution across servers.
9. **Live RTB Auction Simulator**: Brings it all together with a Max-Heap Priority Queue, async staggering, and global context integrations (deducts budgets globally, marks slots as occupied).

## 🚀 Getting Started

Follow these steps to run the project locally:

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd adauction-deck
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to the local URL provided by Vite (usually `http://localhost:5173`) to explore the app!

## 💡 Why This Project?

Understanding DSA is often disconnected from real-world application building. This project serves as an interactive playground where you can see *why* we choose a specific data structure over another, directly impacting business logic like ad revenue and system performance.
