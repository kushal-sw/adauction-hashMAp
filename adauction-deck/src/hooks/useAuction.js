import { useReducer, useEffect } from "react"
import MaxHeap from "../utils/priorityQueue"

const initialState = {
  phase: "idle", // idle | running | calculating | complete
  selectedSlot: null,
  bidders: [], // [{ name, color, maxBid, currentBid, status }]
  bidsReceived: [], // ordered array of bids as they arrive
  winner: null,
  auctionLog: [], // history of all past auction results
  heap: [] // internal representation of the priority queue array for UI
}

function auctionReducer(state, action) {
  switch (action.type) {
    case "SELECT_SLOT":
      return { ...state, selectedSlot: action.payload, phase: "idle", winner: null, bidsReceived: [], bidders: [], heap: [] }
    
    case "START_AUCTION":
      return { 
        ...state, 
        phase: "running", 
        bidders: action.payload, 
        bidsReceived: [], 
        winner: null,
        heap: [] 
      }
    
    case "BID_RECEIVED":
      return {
        ...state,
        bidsReceived: [...state.bidsReceived, action.payload.bid],
        heap: action.payload.heapArray,
        bidders: state.bidders.map(b => 
          b.name === action.payload.bid.bidderName 
            ? { ...b, currentBid: action.payload.bid.amount, status: 'bid_placed' }
            : b
        )
      }
      
    case "SET_PHASE":
      return { ...state, phase: action.payload }
      
    case "AUCTION_COMPLETE":
      return {
        ...state,
        phase: "complete",
        winner: action.payload.winner,
        heap: action.payload.heapArray, // empty after extracting max
        auctionLog: [
          {
            id: Date.now(),
            slot: state.selectedSlot,
            winner: action.payload.winner,
            timestamp: new Date().toLocaleTimeString(),
            participants: state.bidders.length
          },
          ...state.auctionLog
        ].slice(0, 50) // keep last 50
      }
      
    case "RESET":
      return { ...initialState, auctionLog: state.auctionLog }
      
    default:
      return state
  }
}

const BIDDER_PROFILES = [
  { name: "AdCorp", color: "#6366F1" },
  { name: "MediaNet", color: "#22C55E" },
  { name: "PixelBid", color: "#F59E0B" },
  { name: "NexusAds", color: "#EF4444" },
  { name: "BidStream", color: "#8B5CF6" },
  { name: "TradeDesk", color: "#06B6D4" },
]

export function useAuction() {
  const [state, dispatch] = useReducer(auctionReducer, initialState)
  
  // We keep a mutable reference to the actual Priority Queue instance
  const pqRef = { current: new MaxHeap((a, b) => a.amount - b.amount) }

  const selectSlot = (slot) => dispatch({ type: "SELECT_SLOT", payload: slot })

  const startAuction = () => {
    if (!state.selectedSlot) return

    // 1. Generate 5-6 random bidders
    const numBidders = Math.floor(Math.random() * 2) + 5 // 5 or 6
    const shuffled = [...BIDDER_PROFILES].sort(() => 0.5 - Math.random())
    const selectedBidders = shuffled.slice(0, numBidders).map(b => ({
      ...b,
      maxBid: parseFloat((Math.random() * 4 + 0.5).toFixed(2)), // Random max bid $0.50 - $4.50
      currentBid: null,
      status: 'waiting'
    }))

    dispatch({ type: "START_AUCTION", payload: selectedBidders })
    
    // Reset priority queue
    pqRef.current = new MaxHeap((a, b) => a.amount - b.amount)

    // 2. Schedule bids to arrive with random staggers (real-time simulation)
    let maxTime = 0
    selectedBidders.forEach((bidder, index) => {
      // Bids arrive between 400ms and 2500ms
      const delay = Math.floor(Math.random() * 2100) + 400
      if (delay > maxTime) maxTime = delay

      setTimeout(() => {
        const bidObj = {
          id: `bid_${Math.random().toString(36).substr(2, 5)}`,
          bidderName: bidder.name,
          color: bidder.color,
          amount: bidder.maxBid,
          time: new Date().toLocaleTimeString()
        }
        
        // Insert into Priority Queue O(log N)
        pqRef.current.insert(bidObj)
        
        dispatch({ 
          type: "BID_RECEIVED", 
          payload: { 
            bid: bidObj, 
            heapArray: [...pqRef.current.heap] 
          } 
        })
      }, delay)
    })

    // 3. Hammer falls after all bids have arrived + 1 second padding
    setTimeout(() => {
      dispatch({ type: "SET_PHASE", payload: "calculating" })
      
      // Extract max from priority queue O(log N)
      setTimeout(() => {
        const winner = pqRef.current.extractMax()
        dispatch({ 
          type: "AUCTION_COMPLETE", 
          payload: { winner, heapArray: [...pqRef.current.heap] } 
        })
      }, 1000) // 1s animation for "hammer falling"
      
    }, maxTime + 1000)
  }

  const reset = () => dispatch({ type: "RESET" })

  return {
    state,
    selectSlot,
    startAuction,
    reset
  }
}
