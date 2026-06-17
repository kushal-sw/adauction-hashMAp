import { useState, useMemo, useEffect, useRef } from "react"
import ConsistentHash from "../../utils/consistentHash"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Database, Server, ServerCrash, Upload } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"

const INITIAL_SERVERS = ["Server-Alpha", "Server-Beta", "Server-Gamma"]
const SAMPLE_FILES = Array.from({ length: 20 }, (_, i) => `ad_creative_v${i+1}.webp`)
const COLORS = ["#6366F1", "#22C55E", "#F59E0B", "#06B6D4", "#8B5CF6", "#EF4444"]

export default function ImageBalancer() {
  const hashRingRef = useRef(new ConsistentHash(3)) // 3 replicas per server
  const [servers, setServers] = useState([])
  const [newServerName, setNewServerName] = useState("")
  const [newFile, setNewFile] = useState("")
  const [files, setFiles] = useState(SAMPLE_FILES)
  
  const [highlightedFiles, setHighlightedFiles] = useState(new Set())
  const [highlightColor, setHighlightColor] = useState("")
  const [alertMsg, setAlertMsg] = useState(null)
  
  const { toast } = useToast()

  // Initialize
  useEffect(() => {
    if (servers.length === 0) {
      INITIAL_SERVERS.forEach(s => hashRingRef.current.addServer(s))
      setServers([...INITIAL_SERVERS])
    }
  }, [])

  const handleAddServer = (e) => {
    e.preventDefault()
    if (!newServerName || servers.includes(newServerName)) return

    // Track old mappings to highlight changes
    const oldMappings = new Map(files.map(f => [f, hashRingRef.current.getServer(f)]))
    
    hashRingRef.current.addServer(newServerName)
    setServers(prev => [...prev, newServerName])
    setNewServerName("")

    // Find what moved
    const moved = new Set()
    files.forEach(f => {
      if (oldMappings.get(f) !== hashRingRef.current.getServer(f)) {
        moved.add(f)
      }
    })
    
    setHighlightedFiles(moved)
    setHighlightColor("amber") // Amber for remapped due to addition
    
    setAlertMsg({ title: "Server Added", description: `${moved.size} files remapped to new server.` })
    setTimeout(() => setAlertMsg(null), 3000)

    toast({ title: "Server Added", description: `${moved.size} files remapped to new server.` })
    
    setTimeout(() => setHighlightedFiles(new Set()), 3000)
  }

  const handleRemoveServer = (serverName) => {
    // Track old mappings
    const oldMappings = new Map(files.map(f => [f, hashRingRef.current.getServer(f)]))
    
    hashRingRef.current.removeServer(serverName)
    setServers(prev => prev.filter(s => s !== serverName))

    // Find what moved
    const moved = new Set()
    files.forEach(f => {
      if (oldMappings.get(f) !== hashRingRef.current.getServer(f)) {
        moved.add(f)
      }
    })
    
    setHighlightedFiles(moved)
    setHighlightColor("red") // Red for remapped due to failure
    
    toast({ variant: "destructive", title: "Server Removed", description: `${moved.size} files redistributed.` })
    
    setTimeout(() => setHighlightedFiles(new Set()), 3000)
  }

  const handleUpload = (e) => {
    e.preventDefault()
    if (!newFile || files.includes(newFile)) return
    
    setFiles(prev => [...prev, newFile])
    const server = hashRingRef.current.getServer(newFile)
    
    setNewFile("")
    
    setAlertMsg({ title: "File Uploaded", description: `Mapped to ${server} in O(log N).` })
    setTimeout(() => setAlertMsg(null), 3000)

    toast({ title: "File Uploaded", description: `Mapped to ${server} in O(log N).` })
  }

  // Derive mappings and chart data
  const { fileMappings, chartData } = useMemo(() => {
    const mappings = files.map(file => ({
      file,
      server: hashRingRef.current.getServer(file)
    }))

    const counts = {}
    servers.forEach(s => counts[s] = 0)
    mappings.forEach(m => {
      if (counts[m.server] !== undefined) counts[m.server]++
    })

    const chart = Object.keys(counts).map((server, idx) => ({
      server,
      files: counts[server],
      color: COLORS[idx % COLORS.length]
    }))

    return { fileMappings: mappings, chartData: chart }
  }, [servers, files])

  // Get raw ring for SVG visualization
  const ringNodes = hashRingRef.current.getRing()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Database className="text-accent" /> Ad Image Balancer
          </h1>
          <p className="text-textSecondary mt-1">Distribute creative assets evenly using Consistent Hashing.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Consistent Hashing]
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-6">
        
        {/* Left Column - Ring & Chart */}
        <div className="col-span-1 space-y-6">
          <Card className="bg-surface border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg text-center">Hash Ring (360°)</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center p-6">
              <div className="relative w-48 h-48">
                {/* SVG Ring */}
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#2A2A3D" strokeWidth="2" />
                  {ringNodes.map((node, i) => {
                    const angle = (node.hash - 90) * (Math.PI / 180)
                    const x = 50 + 45 * Math.cos(angle)
                    const y = 50 + 45 * Math.sin(angle)
                    const serverIdx = servers.indexOf(node.serverName)
                    const color = COLORS[serverIdx % COLORS.length] || "#94A3B8"
                    return (
                      <circle 
                        key={`${node.serverName}-${i}`} 
                        cx={x} cy={y} r="3" 
                        fill={color} 
                        className="transition-all duration-500"
                      />
                    )
                  })}
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col text-center">
                  <div className="text-2xl font-bold">{servers.length}</div>
                  <div className="text-[10px] uppercase text-textMuted font-bold">Servers</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-surface border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Load Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="server" hide />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip 
                      cursor={{ fill: '#F1F5F9' }}
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px', color: '#0F172A' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                    <Bar dataKey="files" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Controls & File List */}
        <div className="col-span-2 flex flex-col gap-6">
          {alertMsg && (
            <Alert className="bg-green/10 text-green border-green/20">
              <AlertTitle>{alertMsg.title}</AlertTitle>
              <AlertDescription>{alertMsg.description}</AlertDescription>
            </Alert>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-surface border-border">
              <CardContent className="p-4 flex gap-2">
                <form onSubmit={handleAddServer} className="flex-1 flex gap-2">
                  <Input required value={newServerName} onChange={e => setNewServerName(e.target.value)} placeholder="Server-Delta" className="bg-surface2 border-border h-9" />
                  <Button type="submit" className="bg-accent hover:bg-accentDim text-white h-9 px-3">
                    <Server size={16} className="mr-2" /> Add
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="bg-surface border-border">
              <CardContent className="p-4 flex gap-2">
                <form onSubmit={handleUpload} className="flex-1 flex gap-2">
                  <Input required value={newFile} onChange={e => setNewFile(e.target.value)} placeholder="video_ad_1.mp4" className="bg-surface2 border-border h-9" />
                  <Button type="submit" variant="secondary" className="border border-border h-9 px-3">
                    <Upload size={16} className="mr-2" /> Upload
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-surface border-border flex-1 flex flex-col">
            <CardHeader className="pb-2 flex flex-row items-center justify-between border-b border-border">
              <div>
                <CardTitle className="text-lg">File Mappings</CardTitle>
                <CardDescription>O(log N) routing to the correct server.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-4 bg-brand-background/30">
              <div className="grid grid-cols-2 gap-3">
                {fileMappings.map((mapping, idx) => {
                  const isHighlighted = highlightedFiles.has(mapping.file)
                  const serverIdx = servers.indexOf(mapping.server)
                  const dotColor = serverIdx !== -1 ? COLORS[serverIdx % COLORS.length] : "#475569"
                  
                  return (
                    <div 
                      key={idx} 
                      className={`
                        flex items-center justify-between p-3 rounded-lg border transition-all duration-500
                        ${isHighlighted && highlightColor === "amber" ? "bg-amber/10 border-amber" : 
                          isHighlighted && highlightColor === "red" ? "bg-red/10 border-red" : 
                          "bg-surface2 border-border"}
                      `}
                    >
                      <span className="font-mono text-sm truncate w-32" title={mapping.file}>{mapping.file}</span>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dotColor }}></span>
                        <span className="text-xs font-semibold text-textSecondary">{mapping.server || "Unassigned"}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
          
          <div className="flex gap-4 p-4 bg-brand-background rounded-lg border border-border">
            <div className="flex-1">
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-accent"></span>
                Active Servers
              </h4>
              <div className="flex flex-wrap gap-2">
                {servers.map((s, idx) => (
                  <Badge key={s} className="bg-surface2 border-border text-textPrimary hover:bg-surface2 flex items-center gap-2 py-1">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    {s}
                    <button onClick={() => handleRemoveServer(s)} className="ml-1 text-textMuted hover:text-red p-0.5 rounded-full hover:bg-surface">
                      <ServerCrash size={12} />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            <div className="flex-1 border-l border-border pl-4">
              <h4 className="text-sm font-semibold mb-2 text-textSecondary">Why Consistent Hashing?</h4>
              <p className="text-xs text-textSecondary leading-relaxed">
                If we used simple hashing (`hash(key) % N`), adding or removing 1 server would change the mapping for almost *all* files. Consistent Hashing places servers on a virtual ring. When a server changes, only files mapping to that specific segment are moved (~$1/N$ of keys), preserving cache performance.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
