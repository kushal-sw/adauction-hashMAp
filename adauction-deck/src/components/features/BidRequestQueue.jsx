import { useState, useRef, useEffect, useMemo } from "react"
import Queue from "../../utils/queue"
import { getNextRandomUser } from "../../utils/apiCache"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { ListOrdered, Play, ArrowRight, CheckCircle2, MonitorSmartphone, User } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { mockSlots } from "../../data/mockData"

const SITES = ["NewsPortal.in", "TechCrunch.com", "Weather.com", "FinanceToday.io", "SportsHub.net"]

export default function BidRequestQueue() {
  const queueRef = useRef(new Queue())
  const [queueArray, setQueueArray] = useState([])
  const [processedLog, setProcessedLog] = useState([])
  const [autoMode, setAutoMode] = useState(false)
  const [totalProcessed, setTotalProcessed] = useState(0)
  
  const { toast } = useToast()

  const generateRequest = async () => {
    let userName = `usr_${Math.floor(Math.random() * 10000)}`
    let userLocation = ""

    const user = await getNextRandomUser()
    if (user) {
      userName = `${user.name.first} ${user.name.last}`
      userLocation = user.location.country
    }

    return {
      id: `req_${Math.random().toString(36).substr(2, 6)}`,
      site: SITES[Math.floor(Math.random() * SITES.length)],
      userId: userName,
      location: userLocation,
      timestamp: Date.now(),
      timeFormatted: new Date().toLocaleTimeString(),
      bidFloor: (Math.random() * 3 + 0.5).toFixed(2)
    }
  }

  const handleEnqueue = async () => {
    const req = await generateRequest()
    queueRef.current.enqueue(req)
    setQueueArray(queueRef.current.toArray())
  }

  const handleDequeue = () => {
    if (queueRef.current.isEmpty()) return
    
    const req = queueRef.current.dequeue()
    const waitTime = Date.now() - req.timestamp
    
    setQueueArray(queueRef.current.toArray())
    setTotalProcessed(p => p + 1)
    
    const logEntry = {
      ...req,
      processTime: new Date().toLocaleTimeString(),
      waitTimeMs: waitTime
    }
    
    setProcessedLog(prev => [logEntry, ...prev].slice(0, 10)) // Keep last 10
  }

  useEffect(() => {
    let interval;
    if (autoMode) {
      interval = setInterval(() => {
        // Randomly enqueue or dequeue to simulate realistic flow
        if (Math.random() > 0.4) {
          handleEnqueue()
        }
        if (!queueRef.current.isEmpty() && Math.random() > 0.3) {
          handleDequeue()
        }
      }, 800)
    }
    return () => clearInterval(interval)
  }, [autoMode])

  const avgWaitTime = useMemo(() => {
    if (processedLog.length === 0) return 0
    const total = processedLog.reduce((acc, curr) => acc + curr.waitTimeMs, 0)
    return (total / processedLog.length).toFixed(0)
  }, [processedLog])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ListOrdered className="text-accent" /> Bid Request Queue
          </h1>
          <p className="text-textSecondary mt-1">Manage incoming ad requests sequentially with a FIFO Queue.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Queue]
        </Badge>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-surface border-border">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm text-textMuted font-medium uppercase">Queue Length</div>
              <div className="text-2xl font-bold mt-1 text-amber">{queueArray.length}</div>
            </div>
            <ListOrdered className="w-8 h-8 text-textMuted/50" />
          </CardContent>
        </Card>
        <Card className="bg-surface border-border">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm text-textMuted font-medium uppercase">Total Processed</div>
              <div className="text-2xl font-bold mt-1 text-green">{totalProcessed}</div>
            </div>
            <CheckCircle2 className="w-8 h-8 text-textMuted/50" />
          </CardContent>
        </Card>
        <Card className="bg-surface border-border">
          <CardContent className="p-4 flex justify-between items-center">
            <div>
              <div className="text-sm text-textMuted font-medium uppercase">Avg Wait Time</div>
              <div className="text-2xl font-bold mt-1">{avgWaitTime} ms</div>
            </div>
            <Play className="w-8 h-8 text-textMuted/50" />
          </CardContent>
        </Card>
      </div>

      <Card className="bg-surface border-border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-lg">Live Queue Stream</CardTitle>
            <CardDescription>Visualizing First-In-First-Out (FIFO) processing.</CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Auto Mode</span>
              <Switch 
                checked={autoMode}
                onCheckedChange={(val) => {
                  setAutoMode(val)
                  if(val) toast({ title: "Auto Mode Enabled", description: "Simulating live traffic..." })
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleEnqueue} variant="outline" className="border-border hover:bg-surface text-textPrimary" disabled={autoMode}>
                + Enqueue
              </Button>
              <Button onClick={handleDequeue} disabled={queueArray.length === 0 || autoMode} className="bg-accent hover:bg-accentDim text-white">
                Process Next <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Queue Visualization */}
          <div className="my-8 relative h-40 border-y-2 border-dashed border-border/50 bg-brand-background/30 flex items-center px-4 overflow-hidden">
            
            <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-surface to-transparent z-10 flex items-center justify-start px-2 border-r-2 border-red/50">
              <div className="text-[10px] font-bold text-red uppercase transform -rotate-90 origin-center whitespace-nowrap">Process (Front)</div>
            </div>

            <div className="flex gap-3 ml-12 items-center transition-all duration-500 ease-in-out">
              {queueArray.length === 0 && (
                <div className="text-textMuted italic flex w-full h-full items-center pl-8">
                  Queue is empty. Waiting for requests...
                </div>
              )}
              {queueArray.map((req, i) => (
                <div 
                  key={req.id}
                  className={`
                    flex-shrink-0 w-48 h-28 bg-surface2 border rounded-lg p-3 flex flex-col justify-between
                    ${i === 0 ? "border-amber shadow-[0_0_15px_rgba(245,158,11,0.2)]" : "border-border"}
                  `}
                >
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="bg-surface text-textPrimary text-[10px] py-0 px-1">{req.id}</Badge>
                    <span className="text-[10px] text-textMuted">{req.timeFormatted}</span>
                  </div>
                  <div className="text-sm font-medium truncate flex items-center gap-1">
                    <MonitorSmartphone size={14} className="text-accent" /> {req.site}
                  </div>
                  <div className="text-xs text-textSecondary truncate flex items-center gap-1">
                    <User size={12} /> {req.userId}
                    {req.location && <span className="text-textMuted">• {req.location}</span>}
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="text-xs text-textMuted">Floor</div>
                    <div className="font-mono text-sm text-green">${req.bidFloor}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-surface to-transparent z-10 flex items-center justify-end px-2 border-l-2 border-green/50">
              <div className="text-[10px] font-bold text-green uppercase transform -rotate-90 origin-center whitespace-nowrap">Ingest (Back)</div>
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-sm font-semibold mb-4 text-textSecondary uppercase tracking-wider">Recently Processed Log</h3>
            <div className="space-y-2">
              {processedLog.length === 0 ? (
                <div className="text-sm text-textMuted">No requests processed yet.</div>
              ) : (
                processedLog.map((log) => (
                  <div key={log.id + log.processTime} className="flex items-center justify-between p-3 rounded bg-surface2 border border-border text-sm">
                    <div className="flex items-center gap-4">
                      <CheckCircle2 className="w-4 h-4 text-green" />
                      <span className="font-mono text-textMuted w-20">{log.id}</span>
                      <span className="font-medium w-32 truncate">{log.site}</span>
                      <span className="text-textMuted">Floor: ${log.bidFloor}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-textMuted">Wait: <span className="text-amber font-mono">{log.waitTimeMs}ms</span></span>
                      <span className="text-textMuted">{log.processTime}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="p-4 bg-brand-background rounded-lg border border-border">
        <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent"></span>
          DSA Highlight: Queue (FIFO)
        </h4>
        <p className="text-xs text-textSecondary leading-relaxed">
          A Queue operates on a First-In-First-Out (FIFO) principle. In this simulation, `enqueue` adds bid requests to the back of the array, while `dequeue` removes them from the front (`shift()`). This ensures fairness—the first browser to request an ad is the first one served.
        </p>
      </div>
    </div>
  )
}
