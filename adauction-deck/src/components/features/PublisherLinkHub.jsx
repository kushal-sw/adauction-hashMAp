import { useState, useRef, useEffect } from "react"
import { mockPublishers } from "../../data/mockData"
import DoublyLinkedList from "../../utils/linkedList"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Share2, Plus, Search, Trash2, ArrowRightLeft, ArrowRight, Play } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"

export default function PublisherLinkHub() {
  const listRef = useRef(new DoublyLinkedList())
  const [listArray, setListArray] = useState([])
  
  // Highlighting state for traversal / search
  const [activeNodeIndex, setActiveNodeIndex] = useState(-1)
  const [isTraversing, setIsTraversing] = useState(false)

  // Form State
  const [searchQuery, setSearchQuery] = useState("")
  const [newName, setNewName] = useState("")
  const [newUrl, setNewUrl] = useState("")
  const [newCountry, setNewCountry] = useState("")
  const [newTraffic, setNewTraffic] = useState("")
  const [alertMsg, setAlertMsg] = useState(null)

  const { toast } = useToast()

  // Initialize once
  useEffect(() => {
    if (listRef.current.length === 0) {
      mockPublishers.forEach(p => listRef.current.append(p))
      setListArray(listRef.current.toArray())
    }
  }, [])

  const syncList = () => {
    setListArray(listRef.current.toArray())
  }

  const handleAppend = (e) => {
    e.preventDefault()
    if (!newName || !newUrl) return

    listRef.current.append({
      name: newName,
      url: newUrl,
      country: newCountry || "Global",
      traffic: newTraffic || "100K/mo"
    })
    syncList()
    setNewName("")
    setNewUrl("")
    setNewCountry("")
    setNewTraffic("")
    
    setAlertMsg({ title: "Node Appended", description: "O(1) insertion at the tail of the list." })
    setTimeout(() => setAlertMsg(null), 3000)

    toast({ title: "Node Appended", description: "O(1) insertion at the tail of the list." })
  }

  const handleDelete = (name) => {
    const success = listRef.current.delete(name)
    if (success) {
      syncList()
      toast({ title: "Node Deleted", description: "Pointers re-linked successfully." })
    }
  }

  const handleSearch = () => {
    if (!searchQuery) return
    const result = listRef.current.findByName(searchQuery)
    if (result) {
      setActiveNodeIndex(result.index)
      toast({ title: "Node Found", description: `Found at index ${result.index} (O(N) search).` })
      setTimeout(() => setActiveNodeIndex(-1), 3000)
    } else {
      toast({ title: "Not Found", variant: "destructive", description: "Node does not exist in list." })
    }
  }

  const handleTraverse = () => {
    if (isTraversing || listArray.length === 0) return
    setIsTraversing(true)
    let currentIdx = 0

    const interval = setInterval(() => {
      setActiveNodeIndex(currentIdx)
      currentIdx++
      if (currentIdx > listArray.length) {
        clearInterval(interval)
        setIsTraversing(false)
        setActiveNodeIndex(-1)
      }
    }, 400) // 400ms delay per node as per PRD
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Share2 className="text-accent" /> Publisher Link Hub
          </h1>
          <p className="text-textSecondary mt-1">Manage publisher domains using a Doubly Linked List.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Doubly Linked List]
        </Badge>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-surface border-border">
          <CardContent className="p-4">
            <div className="text-sm text-textMuted uppercase">Total Nodes</div>
            <div className="text-2xl font-bold mt-1">{listRef.current.length}</div>
          </CardContent>
        </Card>
        <Card className="col-span-3 bg-surface border-border">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-textMuted uppercase mb-1">List Pointers</div>
              <div className="flex gap-4">
                <div className="text-sm">
                  <span className="text-textSecondary mr-2">Head:</span>
                  <span className="font-mono text-green">{listRef.current.head ? listRef.current.head.data.name : "null"}</span>
                </div>
                <div className="text-sm">
                  <span className="text-textSecondary mr-2">Tail:</span>
                  <span className="font-mono text-amber">{listRef.current.tail ? listRef.current.tail.data.name : "null"}</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search publisher..." 
                className="w-48 bg-surface2 border-border"
              />
              <Button onClick={handleSearch} variant="secondary" className="border border-border">
                <Search size={16} />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visual Chain */}
      <Card className="bg-surface border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-lg">Linked List Visualization</CardTitle>
            <CardDescription>O(1) edge pointers. O(n) sequential access.</CardDescription>
          </div>
          <Button onClick={handleTraverse} disabled={isTraversing} className="bg-accent hover:bg-accentDim text-white">
            <Play className="w-4 h-4 mr-2" /> Walk List (Traversal)
          </Button>
        </CardHeader>
        <CardContent>
          <div className="py-8 overflow-x-auto">
            <div className="flex items-center min-w-max px-4">
              <div className="text-xs font-bold text-textMuted mr-4 tracking-widest">HEAD</div>
              
              {listArray.length === 0 && (
                <div className="italic text-textMuted text-sm">List is empty.</div>
              )}

              {listArray.map((pub, idx) => (
                <div key={pub.name + idx} className="flex items-center">
                  {/* Node Box */}
                  <div className={`
                    relative w-48 bg-surface2 rounded-lg border-2 p-3 transition-all duration-300
                    ${activeNodeIndex === idx 
                      ? "border-accent shadow-[0_0_20px_rgba(99,102,241,0.3)] transform scale-105" 
                      : "border-border hover:border-textMuted"}
                  `}>
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-sm truncate pr-2" title={pub.name}>{pub.name}</div>
                      <button 
                        onClick={() => handleDelete(pub.name)}
                        className="text-textMuted hover:text-red transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="text-xs text-textSecondary truncate">{pub.url}</div>
                    <div className="mt-2 flex justify-between text-xs">
                      <Badge variant="outline" className="text-[10px] py-0 px-1 border-border bg-surface">{pub.country}</Badge>
                      <span className="text-accent">{pub.traffic}</span>
                    </div>

                    {/* Pointer labels */}
                    <div className="absolute -bottom-5 left-2 text-[9px] text-textMuted">prev</div>
                    <div className="absolute -bottom-5 right-2 text-[9px] text-textMuted">next</div>
                  </div>

                  {/* Edges */}
                  {idx < listArray.length - 1 && (
                    <div className="w-16 flex flex-col items-center justify-center px-2">
                      <div className="w-full h-0 border-t-2 border-border relative">
                        <ArrowRight className="absolute -right-1 -top-2 w-4 h-4 text-border" />
                      </div>
                      <div className="w-full h-0 border-t-2 border-border mt-2 relative">
                        <ArrowRight className="absolute -left-1 -top-2 w-4 h-4 text-border transform rotate-180" />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {listArray.length > 0 && (
                <div className="text-xs font-bold text-textMuted ml-4 tracking-widest">TAIL</div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        <Card className="bg-surface border-border">
          <CardHeader>
            <CardTitle className="text-lg">Append Node</CardTitle>
          </CardHeader>
          <CardContent>
            {alertMsg && (
              <Alert className="mb-4 bg-green/10 text-green border-green/20">
                <AlertTitle>{alertMsg.title}</AlertTitle>
                <AlertDescription>{alertMsg.description}</AlertDescription>
              </Alert>
            )}
            <form onSubmit={handleAppend} className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs text-textSecondary font-medium mb-1 block">Publisher Name</label>
                <Input required value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="BlogName.com" className="bg-surface2 border-border" />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-textSecondary font-medium mb-1 block">URL</label>
                <Input required value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="https://" className="bg-surface2 border-border" />
              </div>
              <div>
                <label className="text-xs text-textSecondary font-medium mb-1 block">Country</label>
                <Input value={newCountry} onChange={(e) => setNewCountry(e.target.value)} placeholder="e.g. UK" className="bg-surface2 border-border" />
              </div>
              <div>
                <label className="text-xs text-textSecondary font-medium mb-1 block">Traffic</label>
                <Input value={newTraffic} onChange={(e) => setNewTraffic(e.target.value)} placeholder="e.g. 500K/mo" className="bg-surface2 border-border" />
              </div>
              <Button type="submit" className="col-span-2 bg-accent hover:bg-accentDim text-white mt-2">
                <Plus className="w-4 h-4 mr-2" /> Append to Tail
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="p-4 bg-brand-background rounded-lg border border-border flex flex-col justify-center">
          <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent"></span>
            DSA Highlight: Doubly Linked List
          </h4>
          <p className="text-sm text-textSecondary leading-relaxed mb-4">
            Unlike arrays, linked lists do not require contiguous memory allocation. 
            Insertion at the head or tail is extremely fast ($O(1)$) because we only update pointers.
          </p>
          <p className="text-sm text-textSecondary leading-relaxed">
            However, searching for a specific node requires traversing the list from the beginning, resulting in $O(N)$ time complexity. The double pointers (`prev` and `next`) allow bidirectional traversal and easier deletion.
          </p>
        </div>
      </div>
    </div>
  )
}
