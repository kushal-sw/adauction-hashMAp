import { createContext, useContext, useState, useRef } from "react"
import { mockSlots } from "../data/mockData"
import Stack from "../utils/stack"
import DoublyLinkedList from "../utils/linkedList"

const AppContext = createContext()

export function AppProvider({ children }) {
  // --- Ad Slot Map State ---
  // Using an array here so it's easy to pass around, but AdSlotMap component will use Map for O(1) ops
  const [globalSlots, setGlobalSlots] = useState([...mockSlots])

  // --- Spending History Stack State ---
  const globalStackRef = useRef(new Stack())
  const [globalBudget, setGlobalBudget] = useState(5000.00)
  const [globalStackArray, setGlobalStackArray] = useState([])

  // --- Global Stats ---
  const [auctionCount, setAuctionCount] = useState(0)
  const [lastWinner, setLastWinner] = useState(null)
  
  // Publisher Hub
  const publisherListRef = useRef(new DoublyLinkedList())

  const updateSlotStatus = (slotId, status) => {
    setGlobalSlots(prev => prev.map(s => s.id === slotId ? { ...s, status } : s))
  }

  const pushBudget = (oldBudget, newBudget) => {
    globalStackRef.current.push({
      value: oldBudget,
      timestamp: new Date().toLocaleTimeString(),
      id: Math.random().toString()
    })
    setGlobalStackArray(globalStackRef.current.toArray())
    setGlobalBudget(newBudget)
  }

  const popBudget = () => {
    if (globalStackRef.current.isEmpty()) return null
    const popped = globalStackRef.current.pop()
    setGlobalStackArray(globalStackRef.current.toArray())
    setGlobalBudget(popped.value)
    return popped
  }

  const recordAuctionResult = (winner, slot) => {
    setAuctionCount(prev => prev + 1)
    setLastWinner(winner)
    
    // Integration 1: Mark slot as occupied
    if (slot) {
      updateSlotStatus(slot.id, "occupied")
    }
    
    // Integration 2: Deduct budget from global stack
    if (winner && winner.amount) {
      pushBudget(globalBudget, globalBudget - winner.amount)
    }
  }

  return (
    <AppContext.Provider value={{
      globalSlots, setGlobalSlots, updateSlotStatus,
      globalBudget, setGlobalBudget, globalStackArray, pushBudget, popBudget,
      auctionCount, lastWinner, recordAuctionResult,
      publisherListRef
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  return useContext(AppContext)
}
