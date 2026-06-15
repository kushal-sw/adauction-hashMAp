import { useState, useMemo, useCallback } from "react"
import { cdnGraph as initialGraph } from "../../data/mockData"
import { dijkstra } from "../../utils/dijkstra"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Route as RouteIcon, Play, Zap, Network } from "lucide-react"
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  useNodesState,
  useEdgesState,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

// Initial layout for React Flow
const initialNodes = [
  { id: 'AdServer', position: { x: 50, y: 150 }, data: { label: 'Ad Server (Start)' }, className: 'bg-surface2 text-textPrimary border-2 border-border font-bold' },
  { id: 'CDN-Mumbai', position: { x: 250, y: 50 }, data: { label: 'CDN Mumbai' }, className: 'bg-surface text-textPrimary border border-border' },
  { id: 'CDN-Delhi', position: { x: 250, y: 250 }, data: { label: 'CDN Delhi' }, className: 'bg-surface text-textPrimary border border-border' },
  { id: 'CDN-Chennai', position: { x: 450, y: 50 }, data: { label: 'CDN Chennai' }, className: 'bg-surface text-textPrimary border border-border' },
  { id: 'CDN-Hyderabad', position: { x: 450, y: 250 }, data: { label: 'CDN Hyderabad' }, className: 'bg-surface text-textPrimary border border-border' },
  { id: 'UserBrowser', position: { x: 650, y: 150 }, data: { label: 'User Browser (Target)' }, className: 'bg-surface2 text-textPrimary border-2 border-border font-bold' },
]

const createEdgesFromGraph = (graph, shortestPathEdges = new Set()) => {
  const edges = []
  const seenEdges = new Set() // Prevent undirected dupes for visualization

  for (const source in graph) {
    for (const [target, weight] of graph[source]) {
      const edgeId1 = `${source}-${target}`
      const edgeId2 = `${target}-${source}`
      
      if (!seenEdges.has(edgeId1) && !seenEdges.has(edgeId2)) {
        seenEdges.add(edgeId1)
        const isShortestPath = shortestPathEdges.has(edgeId1) || shortestPathEdges.has(edgeId2)
        
        edges.push({
          id: edgeId1,
          source,
          target,
          label: `${weight}ms`,
          type: 'straight',
          animated: isShortestPath,
          style: { 
            stroke: isShortestPath ? '#22C55E' : '#475569', 
            strokeWidth: isShortestPath ? 3 : 1 
          },
          labelStyle: { fill: '#F1F5F9', fontWeight: 700 },
          labelBgStyle: { fill: '#12121A' },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isShortestPath ? '#22C55E' : '#475569',
          },
        })
      }
    }
  }
  return edges
}

export default function DeliveryRoute() {
  const [graphData, setGraphData] = useState(initialGraph)
  const [pathResult, setPathResult] = useState(null)
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(createEdgesFromGraph(initialGraph))

  // Form State
  const [nodeA, setNodeA] = useState("")
  const [nodeB, setNodeB] = useState("")
  const [latency, setLatency] = useState("")

  const handleFindRoute = () => {
    const result = dijkstra(graphData, "AdServer", "UserBrowser")
    setPathResult(result)

    // Highlight edges
    if (result.path) {
      const pathEdges = new Set()
      for (let i = 0; i < result.path.length - 1; i++) {
        pathEdges.add(`${result.path[i]}-${result.path[i+1]}`)
      }
      setEdges(createEdgesFromGraph(graphData, pathEdges))
      
      // Highlight Nodes
      setNodes(nds => nds.map(node => {
        if (result.path.includes(node.id)) {
          return { ...node, className: 'bg-green/10 text-green border-2 border-green shadow-[0_0_15px_rgba(34,197,94,0.3)] font-bold' }
        }
        return { ...node, className: 'bg-surface text-textPrimary border border-border' }
      }))
    }
  }

  const handleReset = () => {
    setPathResult(null)
    setEdges(createEdgesFromGraph(graphData))
    setNodes(initialNodes)
  }

  const handleAddEdge = (e) => {
    e.preventDefault()
    if (!nodeA || !nodeB || !latency) return
    
    // Add to adjacency list (undirected)
    const newGraph = JSON.parse(JSON.stringify(graphData))
    if (!newGraph[nodeA]) newGraph[nodeA] = []
    if (!newGraph[nodeB]) newGraph[nodeB] = []
    
    newGraph[nodeA].push([nodeB, parseInt(latency)])
    newGraph[nodeB].push([nodeA, parseInt(latency)])
    
    setGraphData(newGraph)
    setEdges(createEdgesFromGraph(newGraph))
    
    setNodeA("")
    setNodeB("")
    setLatency("")
  }

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-100px)]">
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <RouteIcon className="text-accent" /> Fastest Delivery Route
          </h1>
          <p className="text-textSecondary mt-1">Find the lowest latency path across CDN nodes using Dijkstra's Algorithm.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Graph + Dijkstra]
        </Badge>
      </div>

      <div className="grid grid-cols-4 gap-6 flex-1 min-h-0">
        <div className="col-span-3 flex flex-col">
          <Card className="bg-surface border-border flex-1 flex flex-col min-h-0 relative overflow-hidden">
            <div className="absolute top-4 left-4 z-10 bg-surface2/90 p-3 rounded-lg border border-border backdrop-blur-md">
              <div className="text-sm font-semibold mb-2">Controls</div>
              <div className="flex gap-2">
                <Button onClick={handleFindRoute} className="bg-accent hover:bg-accentDim text-white h-8 text-xs">
                  <Play className="w-3 h-3 mr-2" /> Find Fastest Route
                </Button>
                <Button onClick={handleReset} variant="outline" className="border-border text-textSecondary h-8 text-xs">
                  Reset
                </Button>
              </div>
            </div>

            <div className="flex-1 w-full bg-brand-background">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                fitView
                attributionPosition="bottom-right"
              >
                <Background color="#2A2A3D" gap={16} />
                <Controls className="bg-surface2 border-border fill-textPrimary" />
              </ReactFlow>
            </div>

            {pathResult && (
              <div className="absolute bottom-4 left-4 right-4 z-10 bg-green/10 border border-green p-4 rounded-lg backdrop-blur-md flex items-center justify-between">
                <div>
                  <div className="text-green font-bold flex items-center gap-2">
                    <Zap size={18} /> Shortest Path Found ({pathResult.totalCost}ms)
                  </div>
                  <div className="text-sm text-textPrimary mt-1 font-mono">
                    {pathResult.path.join(" → ")}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6 flex flex-col overflow-y-auto pr-2">
          <Card className="bg-surface border-border shrink-0">
            <CardHeader>
              <CardTitle className="text-lg">Add Network Link</CardTitle>
              <CardDescription>Add an edge to the graph.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddEdge} className="space-y-4">
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Node A</label>
                  <Input 
                    required 
                    value={nodeA}
                    onChange={(e) => setNodeA(e.target.value)}
                    placeholder="e.g. CDN-Mumbai" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Node B</label>
                  <Input 
                    required 
                    value={nodeB}
                    onChange={(e) => setNodeB(e.target.value)}
                    placeholder="e.g. CDN-Delhi" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Latency (ms)</label>
                  <Input 
                    required 
                    type="number"
                    value={latency}
                    onChange={(e) => setLatency(e.target.value)}
                    placeholder="5" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <Button type="submit" className="w-full bg-surface2 hover:bg-border text-textPrimary border border-border mt-2">
                  <Network className="w-4 h-4 mr-2" /> Add Edge
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="p-4 bg-brand-background rounded-lg border border-border shrink-0">
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent"></span>
              DSA Highlight: Dijkstra's
            </h4>
            <p className="text-xs text-textSecondary leading-relaxed">
              Dijkstra's Algorithm finds the shortest path between nodes in a weighted graph. By representing the CDN network as an Adjacency List where edge weights are latencies, we can guarantee the ad is delivered via the fastest route possible in $O((V+E) \log V)$ time.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
