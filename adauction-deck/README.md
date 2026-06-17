# adauction-hashMAp

# AdAuction Deck

An interactive Data Structures and Algorithms (DSA) demonstration web application built for the AdTech industry.

Built with React, Vite, Tailwind CSS, and shadcn/ui.

## Features & Data Structures

1. **Ad Slot Map (Hash Map)**: O(1) tracking of advertisement real estate.
2. **Spending Limit History (Stack)**: LIFO stack to track and undo budget modifications.
3. **Bid Request Queue (Queue)**: FIFO processing of incoming ad traffic from browsers.
4. **Audience Match Checker (Hash Set)**: O(min(M,N)) set intersection to verify target demographics.
5. **Profitability Sorter (Max-Heap & Heap Sort)**: O(N log N) campaign sorting by Revenue Per Mille (RPM).
6. **Publisher Link Hub (Doubly Linked List)**: Bidirectional $O(1)$ insertions for publisher domains.
7. **Delivery Route (Graph & Dijkstra)**: Shortest-path routing over CDN networks using `@xyflow/react`.
8. **Image Balancer (Consistent Hashing)**: O(log N) creative asset distribution across servers.
9. **Live RTB Auction Simulator**: Brings it all together with a Max-Heap Priority Queue, async staggering, and global Context integrations (deducts budgets globally, marks slots as occupied).

## Getting Started

1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev`
