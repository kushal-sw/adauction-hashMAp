# AdAuction Deck - Viva & Exam Revision Guide

## 1. App Architecture & Context

### `src/App.jsx`
1. **File path and purpose**: `src/App.jsx` — The root component that sets up routing and wraps the app in the global context provider.
2. **React features used**: None directly in this file.
3. **Props received**: None.
4. **Key functions/logic**: Renders `<AppProvider>`, and `<Router>` with all feature routes (utilizing `StaggeredMenu` for navigation).
5. **Data structures used**: None.
6. **Connections/Data Flow**: Connects all feature components to their respective URL routes. Wraps everything in `AppProvider` to ensure global state is accessible everywhere.

### `src/context/AppContext.jsx`
1. **File path and purpose**: `src/context/AppContext.jsx` — Manages the global state (slots, budget, history, linked list) for the application using React Context.
2. **React features used**: 
   - `createContext()`: Creates `AppContext`.
   - `useContext()`: Exported as `useAppContext()` to consume the context.
   - `useState(mockSlots)` for `globalSlots`: Tracks the state of all ad slots globally.
   - `useRef(new Stack())` for `globalStackRef`: Holds the actual Stack instance for spending history.
   - `useState(5000.00)` for `globalBudget`: Tracks the current total budget.
   - `useState([])` for `globalStackArray`: Tracks the stack array for React re-renders.
   - `useState(0)` for `auctionCount`: Tracks total auctions run.
   - `useState(null)` for `lastWinner`: Tracks the winner of the most recent auction.
   - `useRef(new DoublyLinkedList())` for `publisherListRef`: Holds the Doubly Linked List instance for publishers.
3. **Props received**: `children` (React nodes to wrap).
4. **Key functions/logic**: 
   - `updateSlotStatus(slotId, status)`: Updates the status of a specific slot in `globalSlots`.
   - `pushBudget(oldBudget, newBudget)`: Pushes the old budget to `globalStackRef` and updates `globalBudget`.
   - `popBudget()`: Pops the last budget from `globalStackRef` and restores it to `globalBudget`.
   - `recordAuctionResult(winner, slot)`: Increments `auctionCount`, sets `lastWinner`, updates slot status to "occupied", and deducts winner amount from `globalBudget` via `pushBudget`.
5. **Data structures used**: Stack (via `utils/stack.js`) for budget history, Doubly Linked List (via `utils/linkedList.js`) for publisher list.
6. **Connections/Data Flow**: Provides data to almost all feature components (Dashboard, SpendingHistory, AuctionSimulator, etc.). `recordAuctionResult` acts as the main integration point when an auction finishes.

## 2. Core Features (DSA Implementations)

### `src/components/features/AdSlotMap.jsx`
1. **File path and purpose**: `src/components/features/AdSlotMap.jsx` — Manages and queries ad inventory using a Hash Map for O(1) lookups.
2. **React features used**: 
   - `useAppContext()`: Reads `globalSlots`.
   - `useEffect()` for `slotMap`: Recomputes the `Map` instance whenever `globalSlots` changes, ensuring global state syncs correctly to the O(1) map without infinite renders.
   - `useState("")` for `searchId`: Tracks the ID input by the user for searching.
   - `useState(null)` for `searchResult`: Tracks the found slot or "not_found" flag.
   - `useState(false)` for `isBlinking`: Triggers a CSS blink animation on search.
3. **Props received**: None.
4. **Key functions/logic**:
   - `handleSearch()`: Uses `slotMap.get(searchId)` to retrieve slot data instantly (O(1) time).
   - `clearSearch()`: Resets `searchId` and `searchResult`.
5. **Data structures used**: Hash Map (native JS `Map`). Used to store `globalSlots` with `id` as the key and the slot object as the value, enabling O(1) retrieval instead of O(N) array searching.
6. **Connections/Data Flow**: Reads `globalSlots` from `AppContext`. When an auction simulator occupies a slot, this component reflects it instantly as `globalSlots` updates.

### `src/components/features/SpendingHistory.jsx`
1. **File path and purpose**: `src/components/features/SpendingHistory.jsx` — Visualizes the budget history and allows undoing budget changes using a Stack.
2. **React features used**: 
   - `useAppContext()`: Destructures `globalBudget`, `globalStackArray`, `pushBudget`, `popBudget`.
   - `useState("")` for `newBudgetInput`: Tracks the user input for the new budget value.
   - `useToast()`: Dispatches toast notifications.
3. **Props received**: None.
4. **Key functions/logic**:
   - `handleUpdate()`: Validates input and calls `pushBudget(globalBudget, newBudget)` to save history and update.
   - `handleUndo()`: Calls `popBudget()` to revert to the previous budget state.
5. **Data structures used**: Stack (LIFO). `push()` is used when budget updates (O(1)), and `pop()` is used when undoing (O(1)).
6. **Connections/Data Flow**: Directly manipulates the global stack and budget in `AppContext`. Any budget deductions from the Auction Simulator will appear here automatically.

### `src/components/features/BidRequestQueue.jsx`
1. **File path and purpose**: `src/components/features/BidRequestQueue.jsx` — Simulates incoming ad bid requests using a FIFO Queue.
2. **React features used**: 
   - `useRef(new Queue())` for `queueRef`: Holds the actual Queue instance without triggering re-renders on its own.
   - `useState([])` for `queueArray`: State representation of the queue for UI rendering.
   - `useState(false)` for `isProcessing`: Tracks if the automatic queue processing loop is running.
   - `useState(null)` for `processedItem`: Tracks the most recently dequeued item for UI display.
   - `useEffect()`: Cleans up the `setInterval` when the component unmounts or `isProcessing` changes.
3. **Props received**: None.
4. **Key functions/logic**:
   - `handleEnqueue()`: Adds a new mock bid request to `queueRef` and syncs `queueArray`.
   - `handleDequeue()`: Removes the front item from `queueRef`, sets it to `processedItem`, and syncs `queueArray`.
   - `toggleProcessing()`: Starts/stops an interval that calls `handleDequeue` every 1.5 seconds.
5. **Data structures used**: Queue (FIFO). `enqueue()` adds to the back (simulating incoming network requests), and `dequeue()` processes from the front.
6. **Connections/Data Flow**: Uses the `Queue` class from `utils/queue.js`. Operates independently of global state.

### `src/components/features/AudienceChecker.jsx`
1. **File path and purpose**: `src/components/features/AudienceChecker.jsx` — Calculates the overlap between two audience segments using Hash Sets.
2. **React features used**: 
   - `useState(audienceSegmentA)` for `segmentA`: Tracks the list of users in Segment A.
   - `useState(audienceSegmentB)` for `segmentB`: Tracks the list of users in Segment B.
   - `useState(null)` for `intersection`: Tracks the resulting array of overlapping users.
   - `useState(false)` for `isCalculating`: Tracks loading state during intersection calculation.
3. **Props received**: None.
4. **Key functions/logic**:
   - `findIntersection()`: Creates a `Set` from `segmentA`'s IDs (O(N)), then filters `segmentB` by checking `set.has(user.id)` (O(1) per check). Overall time complexity O(M + N).
5. **Data structures used**: Hash Set (native JS `Set`). Used to achieve O(1) lookups when finding the intersection of two arrays, avoiding O(N*M) nested loops.
6. **Connections/Data Flow**: Operates independently using local mock data.

### `src/components/features/ProfitabilitySorter.jsx`
1. **File path and purpose**: `src/components/features/ProfitabilitySorter.jsx` — Ranks campaigns by RPM (Revenue Per Mille) using a Max-Heap (Heap Sort).
2. **React features used**: 
   - `useState(mockCampaigns)` for `campaigns`: Tracks the list of campaigns with calculated RPM.
   - `useState(false)` for `isSorted`: Tracks if the array is currently sorted.
   - `useState("desc")` for `sortOrder`: Tracks sorting direction.
   - `useState("")` for `newName`, `newImpressions`, `newRevenue`: Tracks form inputs for new campaigns.
3. **Props received**: None.
4. **Key functions/logic**:
   - `calculateRPM(revenue, impressions)`: Helper to calculate RPM.
   - `handleSort()`: Instantiates `MaxHeap`, inserts all campaigns (O(N log N)), extracts max sequentially into a sorted array (O(N log N)), and updates `campaigns` state.
   - `handleAddCampaign()`: Appends a new campaign and resets `isSorted` to false.
5. **Data structures used**: Max-Heap. Used specifically to implement Heap Sort by inserting all elements and then calling `extractMax()` repeatedly.
6. **Connections/Data Flow**: Uses `MaxHeap` class from `utils/priorityQueue.js`. Independent of global context.

### `src/components/features/PublisherLinkHub.jsx`
1. **File path and purpose**: `src/components/features/PublisherLinkHub.jsx` — Manages publisher domains using a Doubly Linked List for O(1) insertions/deletions at ends.
2. **React features used**: 
   - `useRef(new DoublyLinkedList())` for `listRef`: Holds the actual Doubly Linked List instance.
   - `useState([])` for `listArray`: Array representation of the list for rendering.
   - `useState(-1)` for `activeNodeIndex`: Tracks the highlighted node during traversal/search.
   - `useState(false)` for `isTraversing`: Tracks if the traversal animation is running.
   - `useState("")` for various form inputs (`searchQuery`, `newName`, etc.).
   - `useEffect()`: Initializes `listRef` with mock data exactly once on mount.
3. **Props received**: None.
4. **Key functions/logic**:
   - `handleAppend()`: Calls `listRef.current.append()` (O(1)) and syncs UI.
   - `handleDelete(name)`: Calls `listRef.current.delete(name)` to remove a node by re-linking pointers.
   - `handleSearch()`: Calls `findByName` (O(N) traversal) to find a node and sets `activeNodeIndex`.
   - `handleTraverse()`: Uses `setInterval` to visually step through the list array one by one.
5. **Data structures used**: Doubly Linked List. Allows O(1) appending at the tail, and O(N) sequential traversal. Nodes maintain `next` and `prev` pointers.
6. **Connections/Data Flow**: Uses `DoublyLinkedList` from `utils/linkedList.js`. Operates independently of global context.

### `src/components/features/DeliveryRoute.jsx`
1. **File path and purpose**: `src/components/features/DeliveryRoute.jsx` — Finds the lowest latency route between ad servers using Dijkstra's Algorithm on a Graph.
2. **React features used**: 
   - `useState(initialNodes)` / `useState(initialEdges)`: For React Flow graph rendering.
   - `useState(null)` for `shortestPath`: Tracks the resulting path and cost from Dijkstra.
   - `useState(false)` for `isCalculating`: Tracks calculation state.
   - `useReactFlow()`: Hook from React Flow to manipulate viewport.
   - Hooks from `reactflow`: `useNodesState`, `useEdgesState`. `handleAddEdge` dynamically pushes to `nodes` state to ensure new custom locations appear visually.
3. **Props received**: None.
4. **Key functions/logic**:
   - `buildGraph()`: Converts `edges` array into an adjacency list `graph[source] = [target, weight]`.
   - `calculateShortestPath()`: Calls `dijkstra(graph, "us-east", "ap-south")`, parses the result, and updates edge/node styles to highlight the shortest path.
   - External API call to `get.geojs.io` implemented to fetch real IP location with an automatic fallback to Tokyo (JP) to avoid adblocker/rate-limit errors.
5. **Data structures used**: Graph (Adjacency List). Uses Dijkstra's algorithm to find the minimum weight path between nodes representing servers.
6. **Connections/Data Flow**: Uses `dijkstra` function from `utils/dijkstra.js`. Independent component.

### `src/components/features/ImageBalancer.jsx`
1. **File path and purpose**: `src/components/features/ImageBalancer.jsx` — Distributes ad assets across CDN servers using Consistent Hashing.
2. **React features used**: 
   - `useRef(new ConsistentHash(3))` for `hashRing`: Holds the ConsistentHash instance.
   - `useState(["CDN-Alpha", "CDN-Beta", "CDN-Gamma"])` for `servers`: Tracks active servers.
   - `useState(mockAssets)` for `assets`: Tracks ad assets.
   - `useState([])` for `ringState`: Array representation of the hash ring for visualization.
   - `useEffect()`: Rebuilds the hash ring whenever `servers` changes and re-maps all assets to their assigned servers.
3. **Props received**: None.
4. **Key functions/logic**:
   - `addServer()`: Adds a new server to the state, triggering the effect to rebalance.
   - `removeServer(name)`: Removes a server, triggering rebalance.
5. **Data structures used**: Array (used as a Ring) and Hash Function. Consistent Hashing places servers and data on a circular hash space, minimizing data movement when servers are added/removed.
6. **Connections/Data Flow**: Uses `ConsistentHash` from `utils/consistentHash.js`. Independent component.

### `src/components/features/Dashboard.jsx`
1. **File path and purpose**: `src/components/features/Dashboard.jsx` — The main landing page summarizing system stats and DSA module integrations.
2. **React features used**: 
   - `useAppContext()`: Destructures `globalSlots`, `globalBudget`, `auctionCount`, `lastWinner`, `globalStackArray`.
3. **Props received**: None.
4. **Key functions/logic**:
   - Calculates `availableSlots` and `occupiedSlots` based on `globalSlots.filter`.
5. **Data structures used**: None implemented here, just displays summaries.
6. **Connections/Data Flow**: Reads heavily from `AppContext` to show real-time changes resulting from the Auction Simulator and Spending History.

## 3. Simulator Components

### `src/components/simulator/AuctionSimulator.jsx`
1. **File path and purpose**: `src/components/simulator/AuctionSimulator.jsx` — The core integration piece that runs a Real-Time Bidding (RTB) auction using a Max-Heap Priority Queue.
2. **React features used**: 
   - `useAuction()`: Custom hook providing `state`, `selectSlot`, `startAuction`, `reset`.
   - `useAppContext()`: Destructures `globalSlots`, `recordAuctionResult`.
   - `useEffect()`: Auto-selects an available slot on mount.
   - `useEffect()`: Calls `recordAuctionResult(winner, slot)` when auction completes.
   - `useMemo()` for `chartData`: Sorts the current heap array for the live bar chart.
3. **Props received**: None.
4. **Key functions/logic**:
   - Triggers `startAuction()` which kicks off the asynchronous bidding process.
   - Handles the UI integration of the live Priority Queue chart and bidder cards.
5. **Data structures used**: Max-Heap Priority Queue (managed inside `useAuction`).
6. **Connections/Data Flow**: The most integrated component. Reads `globalSlots` to select targets. When an auction wins, it calls `recordAuctionResult` which updates the Slot Map (Hash Map) and Spending History (Stack) globally.

### `src/components/simulator/AuctionLog.jsx`
1. **File path and purpose**: `src/components/simulator/AuctionLog.jsx` — Displays a scrolling list of completed auctions.
2. **React features used**: None directly.
3. **Props received**: `log` (Array of auction result objects).
4. **Key functions/logic**: Maps over the `log` array to render historical data.
5. **Data structures used**: Array (used as a list of logs).
6. **Connections/Data Flow**: Receives data from `AuctionSimulator` state.

### `src/components/simulator/BidderCard.jsx`
1. **File path and purpose**: `src/components/simulator/BidderCard.jsx` — UI component for a single DSP bidder in the simulator.
2. **React features used**: None.
3. **Props received**: `bidder` (object with name, color, currentBid, status), `isWinner` (boolean), `isLoser` (boolean).
4. **Key functions/logic**: Conditional styling based on winner/loser/waiting status.
5. **Data structures used**: None.
6. **Connections/Data Flow**: Renders data passed down from `AuctionSimulator`.

## 4. Hooks & Utilities

### `src/hooks/useAuction.js`
1. **File path and purpose**: `src/hooks/useAuction.js` — State machine and logic controller for the Real-Time Bidding simulation.
2. **React features used**: 
   - `useReducer(auctionReducer, initialState)`: Manages complex phase transitions (idle -> running -> calculating -> complete).
   - `useRef({ current: new MaxHeap() })` for `pqRef`: Holds the mutable Max-Heap instance across renders without triggering them directly.
3. **Props received**: N/A (Hook).
4. **Key functions/logic**:
   - `startAuction()`: Generates random bidders, schedules random `setTimeout`s (400-2500ms) to simulate async network bids.
   - In the timeouts, calls `pqRef.current.insert(bid)` (O(log N)) and dispatches state updates.
   - After max time, calls `pqRef.current.extractMax()` (O(log N)) to determine the winner instantly.
5. **Data structures used**: Max-Heap Priority Queue. Guarantees that no matter how bids arrive or how many there are, the highest bid is always at the root and extractable in O(log N) time.
6. **Connections/Data Flow**: Instantiates `MaxHeap` from `utils/priorityQueue.js`. Returns state and actions to `AuctionSimulator.jsx`.

### `src/utils/priorityQueue.js`
1. **File path and purpose**: `src/utils/priorityQueue.js` — Core Max-Heap implementation.
2. **React features used**: None (Vanilla JS class).
3. **Props received**: N/A.
4. **Key functions/logic**:
   - `insert()`: Pushes to array and calls `heapifyUp()`.
   - `extractMax()`: Swaps root with last element, pops it, and calls `heapifyDown()`.
   - `heapifyUp()`, `heapifyDown()`: Maintains heap property.
5. **Data structures used**: Max-Heap (Array-based binary tree).
6. **Connections/Data Flow**: Used by `ProfitabilitySorter` (for Heap Sort) and `useAuction` (for live priority queue).

### `src/utils/linkedList.js`
1. **File path and purpose**: `src/utils/linkedList.js` — Doubly Linked List implementation.
2. **React features used**: None (Vanilla JS class).
3. **Props received**: N/A.
4. **Key functions/logic**:
   - `append()`: Adds to tail in O(1).
   - `prepend()`: Adds to head in O(1).
   - `delete(name)`: Re-links `prev` and `next` pointers to remove a node.
   - `findByName(name)`: Traverses nodes O(N) to find a match.
5. **Data structures used**: Doubly Linked List. Nodes have `next` and `prev` pointers.
6. **Connections/Data Flow**: Used by `PublisherLinkHub` and initialized globally in `AppContext`.

### `src/utils/stack.js`
1. **File path and purpose**: `src/utils/stack.js` — Stack implementation.
2. **React features used**: None (Vanilla JS class).
3. **Props received**: N/A.
4. **Key functions/logic**:
   - `push()`: Appends to array (O(1)).
   - `pop()`: Removes from end of array (O(1)).
5. **Data structures used**: Stack (LIFO array wrapper).
6. **Connections/Data Flow**: Used by `AppContext` to manage `globalBudget` history.

### `src/utils/queue.js`
1. **File path and purpose**: `src/utils/queue.js` — Queue implementation.
2. **React features used**: None (Vanilla JS class).
3. **Props received**: N/A.
4. **Key functions/logic**:
   - `enqueue()`: Pushes to array.
   - `dequeue()`: Uses `shift()` to remove from front.
5. **Data structures used**: Queue (FIFO array wrapper).
6. **Connections/Data Flow**: Used by `BidRequestQueue`.

### `src/utils/dijkstra.js`
1. **File path and purpose**: `src/utils/dijkstra.js` — Logic for Dijkstra's shortest path algorithm.
2. **React features used**: None (Vanilla JS function).
3. **Props received**: N/A.
4. **Key functions/logic**:
   - `dijkstra(graph, startNode, targetNode)`: Initializes distances to Infinity, iteratively relaxes edges of the lowest-cost unvisited node, and reconstructs the shortest path array.
5. **Data structures used**: Graph traversal / Dijkstra's algorithm.
6. **Connections/Data Flow**: Called by `DeliveryRoute.jsx`.

### `src/utils/consistentHash.js`
1. **File path and purpose**: `src/utils/consistentHash.js` — Consistent Hashing logic for load balancing.
2. **React features used**: None (Vanilla JS class).
3. **Props received**: N/A.
4. **Key functions/logic**:
   - `hashString()`: Generates a numeric hash for a string, modulo 360 to map to a ring.
   - `addServer()`, `removeServer()`: Adds/removes virtual nodes on the ring.
   - `getServer(key)`: Finds the first server hash >= the item's hash.
5. **Data structures used**: Consistent Hash Ring.
6. **Connections/Data Flow**: Used by `ImageBalancer.jsx`.

### `src/utils/apiCache.js`
1. **File path and purpose**: `src/utils/apiCache.js` — Utility to fetch random users and cache them to avoid rate limits.
2. **React features used**: None.
3. **Props received**: N/A.
4. **Key functions/logic**: `getNextRandomUser()` fetches 20 users at once, stores them in `userCache` array, and `pop()`s one out per call.
5. **Data structures used**: Array acting as a simple Cache/Buffer.
6. **Connections/Data Flow**: Not heavily integrated, intended as a utility for mock data fetching.

---

## 6. Viva Questions

1. **How is the Ad Slot Map achieving O(1) time complexity?**
   *Answer*: We used the native JavaScript `Map` object which implements a hash table under the hood. Looking up a slot by its ID takes constant time, avoiding O(N) array iterations.

2. **Why use a Priority Queue (Max-Heap) for the RTB Auction Simulator?**
   *Answer*: In Real-Time Bidding, bids arrive asynchronously. A Max-Heap allows us to insert each incoming bid in O(log N) time and instantly grab the highest bid at the end of the auction using `extractMax()` in O(log N) time, which is much faster than sorting an array (O(N log N)).

3. **How does the global state management connect the Auction Simulator to the rest of the app?**
   *Answer*: `AppContext` holds the global state. When the auction hook completes (`AUCTION_COMPLETE`), it triggers `recordAuctionResult` in context. This function deducts the winning amount from `globalBudget` (pushing to the history Stack) and updates the status of the slot in `globalSlots`, which instantly reflects in the Ad Slot Map.

4. **Why did you use a Stack for the Spending History?**
   *Answer*: Undo operations inherently follow a Last-In-First-Out (LIFO) pattern. The Stack guarantees O(1) `push()` when a new budget is set, and O(1) `pop()` to retrieve the immediately preceding state.

5. **How does `ProfitabilitySorter` implement Heap Sort?**
   *Answer*: It creates an empty Max-Heap using our custom class, inserts all campaign RPM values (O(N log N)), and then repeatedly calls `extractMax()` into a new array (O(N log N)). This guarantees O(N log N) time complexity for the sort.

6. **What is the advantage of the Doubly Linked List in the Publisher Hub?**
   *Answer*: It allows O(1) insertion at both the head and the tail. Because nodes have both `prev` and `next` pointers, deleting a node in the middle is just a matter of re-linking the surrounding pointers, though finding that node still takes O(N) time.

7. **How does the Audience Checker handle overlaps without O(N^2) complexity?**
   *Answer*: It converts one of the audience arrays into a Hash Set (`new Set()`). Searching a Set takes O(1) time. We then filter the second array against the Set, reducing the overall time complexity from O(M * N) to O(M + N).

8. **In `useAuction.js`, why is the priority queue stored in a `useRef` instead of `useState`?**
   *Answer*: The Priority Queue is a mutable class instance. If we put it in `useState`, every `insert()` would require deeply cloning the heap array to trigger a re-render. By using `useRef`, we mutate the class directly, and then manually dispatch an array copy to state to update the UI.

9. **How does Consistent Hashing in the Image Balancer prevent total cache invalidation?**
   *Answer*: It maps both servers and data to the same circular hash space (0-359 degrees). If a server goes down, only the data mapped to that specific server segment shifts to the next available server on the ring, rather than remapping the entire dataset.

10. **In `DeliveryRoute`, what graph representation did you use for Dijkstra's algorithm?**
    *Answer*: I used an Adjacency List. I transformed the React Flow edges into a dictionary where each node key points to an array of `[neighbor, weight]` tuples, which is the most efficient way to iterate over neighbors during Dijkstra's edge relaxation phase.

11. **How would you implement a visual ad slot map showing available advertising spaces?**
    *Answer*: I implemented this using a Hash Map (native JavaScript `Map`). We store each ad slot object with its `id` as the key. This allows O(1) constant time lookup, updating, and querying of availability status across the visual map, instead of having to search through an array of slots.

12. **What's the best approach to track spending limit changes with history log and safe reversal?**
    *Answer*: The best approach is using a Stack data structure. Since we only need to reverse the *most recent* change (Last-In-First-Out), pushing each budget change onto a Stack allows us to maintain a full history. A safe reversal is just a matter of `pop()`ping the top value off the stack in O(1) time and setting the current budget to that popped value.

13. **Explain how to implement an audience match checker that instantly verifies browsing data.**
    *Answer*: This can be implemented using a Hash Set. If we have two arrays of audience browsing data (e.g., user IDs), converting one array into a `Set` allows O(1) lookups. We can then filter the second array by checking if each item exists in the Set. This reduces the time complexity from O(M * N) (nested loops) to O(M + N).

14. **How would you design a profitability sorter that ranks campaigns by earnings per view instantly?**
    *Answer*: I used a Max-Heap data structure to implement Heap Sort. We calculate the RPM (Revenue Per Mille) for each campaign, insert them all into a Max-Heap (which takes O(N log N) time), and then repeatedly call `extractMax()` to pull the most profitable campaigns in sorted order, guaranteeing an efficient O(N log N) sorting mechanism overall.

15. **How would you implement an ad image storage balancer that distributes images evenly across servers?**
    *Answer*: I implemented this using Consistent Hashing. We hash both the server IDs and the ad image IDs onto a circular ring (e.g., 0-359 degrees). Each image is assigned to the first server it encounters moving clockwise on the ring. This ensures that if a server is added or removed, only a small fraction of the images need to be reassigned, preventing a total cache miss cascade across all servers.
