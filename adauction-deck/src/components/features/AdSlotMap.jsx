import { useState, useMemo } from "react"
import { mockSlots } from "../../data/mockData"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Plus, Trash2, MapIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { useAppContext } from "../../context/AppContext"

export default function AdSlotMap() {
  const { globalSlots, setGlobalSlots } = useAppContext()
  
  // Initialize Hash Map from Context
  const initialMap = new Map()
  globalSlots.forEach(slot => initialMap.set(slot.id, slot))
  
  // We store the map in state to trigger re-renders when it changes.
  const [slotMap, setSlotMap] = useState(initialMap)

  // Sync back to context when map changes locally (for simple demo purposes)
  // In a robust app, context would be the source of truth, but we want to show O(1) map ops here.
  useMemo(() => {
    // If context changed from outside (e.g. simulator), update our local map
    const newMap = new Map()
    globalSlots.forEach(s => newMap.set(s.id, s))
    setSlotMap(newMap)
  }, [globalSlots])
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResult, setSearchResult] = useState(null)
  const [lookupTime, setLookupTime] = useState(null)
  
  const { toast } = useToast()

  // Form State
  const [newSite, setNewSite] = useState("")
  const [newSize, setNewSize] = useState("")
  const [newCpm, setNewCpm] = useState("")
  const [alertMsg, setAlertMsg] = useState(null)

  const handleSearch = () => {
    const start = performance.now()
    // O(1) Map Lookup
    const result = slotMap.get(searchQuery)
    const end = performance.now()
    
    setLookupTime((end - start).toFixed(4))
    setSearchResult(result || "not_found")
  }

  const handleAddSlot = (e) => {
    e.preventDefault()
    if (!newSite || !newSize || !newCpm) return
    
    const newId = `slot_${Math.random().toString(36).substr(2, 6)}`
    const newSlot = {
      id: newId,
      site: newSite,
      size: newSize,
      status: "available",
      cpm: parseFloat(newCpm)
    }

    // O(1) Map Insert
    const newMap = new Map(slotMap)
    newMap.set(newId, newSlot)
    setSlotMap(newMap)
    setGlobalSlots(Array.from(newMap.values()))

    setNewSite("")
    setNewSize("")
    setNewCpm("")
    
    setAlertMsg({ title: "Slot Added", description: `Added ${newId} to Hash Map in O(1) time.` })
    setTimeout(() => setAlertMsg(null), 3000)

    toast({
      title: "Slot Added",
      description: `Added ${newId} to Hash Map in O(1) time.`,
    })
  }

  const handleRemove = (id) => {
    // O(1) Map Delete
    const newMap = new Map(slotMap)
    newMap.delete(id)
    setSlotMap(newMap)
    setGlobalSlots(Array.from(newMap.values()))
    
    if (searchQuery === id) {
      setSearchResult(null)
      setLookupTime(null)
    }
  }

  // Derive stats
  const stats = useMemo(() => {
    let available = 0
    let occupied = 0
    let totalCpm = 0
    slotMap.forEach((slot) => {
      if (slot.status === "available") available++
      else occupied++
      totalCpm += slot.cpm
    })
    return {
      total: slotMap.size,
      available,
      occupied,
      avgCpm: slotMap.size ? (totalCpm / slotMap.size).toFixed(2) : "0.00"
    }
  }, [slotMap])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MapIcon className="text-accent" /> Ad Slot Map
          </h1>
          <p className="text-textSecondary mt-1">Manage advertising real estate using an O(1) Hash Map.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Hash Map]
        </Badge>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Slots", value: stats.total },
          { label: "Available", value: stats.available, color: "text-green" },
          { label: "Occupied", value: stats.occupied, color: "text-amber" },
          { label: "Avg CPM", value: `$${stats.avgCpm}` }
        ].map((s, i) => (
          <Card key={i} className="bg-surface border-border">
            <CardContent className="p-4 flex flex-col justify-center items-center">
              <div className="text-sm text-textMuted font-medium uppercase tracking-wider">{s.label}</div>
              <div className={`text-2xl font-bold mt-1 ${s.color || "text-textPrimary"}`}>{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          {/* Lookup Card */}
          <Card className="bg-surface border-border">
            <CardHeader>
              <CardTitle className="text-lg">O(1) Slot Lookup</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3">
                <Input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter Slot ID (e.g., slot_001)" 
                  className="bg-surface2 border-border"
                />
                <Button onClick={handleSearch} className="bg-accent hover:bg-accentDim text-white">
                  <Search className="w-4 h-4 mr-2" /> Lookup
                </Button>
              </div>

              {lookupTime !== null && (
                <div className="mt-4 p-4 rounded-md bg-surface2 border border-border flex items-start gap-4">
                  <div className="flex-1">
                    {searchResult === "not_found" ? (
                      <div className="text-red font-medium">Slot not found in Map.</div>
                    ) : (
                      <div>
                        <div className="text-green font-medium mb-1">Slot Found!</div>
                        <div className="text-sm text-textSecondary">
                          Site: <span className="text-textPrimary font-mono">{searchResult.site}</span> | 
                          Size: <span className="text-textPrimary font-mono">{searchResult.size}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-textMuted uppercase">Lookup Time</div>
                    <div className="text-accent font-mono">{lookupTime} ms</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Map Contents */}
          <div className="grid grid-cols-2 gap-4">
            {Array.from(slotMap.values()).map(slot => (
              <Card key={slot.id} className="bg-surface2 border-border relative group">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="outline" className="font-mono text-xs border-border text-textMuted">{slot.id}</Badge>
                    <Badge className={slot.status === "available" ? "bg-green/10 text-green" : "bg-amber/10 text-amber"}>
                      {slot.status}
                    </Badge>
                  </div>
                  <div className="font-bold text-lg mb-1">{slot.site}</div>
                  <div className="text-sm text-textSecondary flex justify-between">
                    <span>{slot.size}</span>
                    <span className="font-mono text-accent">${slot.cpm.toFixed(2)} CPM</span>
                  </div>
                  <button 
                    onClick={() => handleRemove(slot.id)}
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-1.5 bg-red/10 text-red rounded-md hover:bg-red/20 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Add New Slot Sidebar */}
        <div>
          <Card className="bg-surface border-border">
            <CardHeader>
              <CardTitle className="text-lg">Add New Slot</CardTitle>
              <CardDescription>Insert into Hash Map</CardDescription>
            </CardHeader>
            <CardContent>
              {alertMsg && (
                <Alert className="mb-4 bg-green/10 text-green border-green/20">
                  <AlertTitle>{alertMsg.title}</AlertTitle>
                  <AlertDescription>{alertMsg.description}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={handleAddSlot} className="space-y-4">
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Site Name</label>
                  <Input 
                    required 
                    value={newSite}
                    onChange={(e) => setNewSite(e.target.value)}
                    placeholder="e.g. MyBlog.com" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Size</label>
                  <Input 
                    required 
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    placeholder="e.g. 300x250" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">CPM ($)</label>
                  <Input 
                    required 
                    type="number" 
                    step="0.01"
                    value={newCpm}
                    onChange={(e) => setNewCpm(e.target.value)}
                    placeholder="2.50" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <Button type="submit" className="w-full bg-accent hover:bg-accentDim text-white mt-2">
                  <Plus className="w-4 h-4 mr-2" /> Add to Map
                </Button>
              </form>
            </CardContent>
          </Card>
          
          <div className="mt-6 p-4 bg-brand-background rounded-lg border border-border">
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent"></span>
              DSA Highlight: Hash Map
            </h4>
            <p className="text-xs text-textSecondary leading-relaxed">
              A Hash Map provides O(1) average-case time complexity for lookups, insertions, and deletions. It is the ideal data structure for an ad exchange to quickly find slot details by ID when a bid request arrives.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
