import { useEffect, useMemo } from "react"
import { useAuction } from "../../hooks/useAuction"
import BidderCard from "./BidderCard"
import AuctionLog from "./AuctionLog"
import { mockSlots } from "../../data/mockData"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Gavel, Play, RefreshCw, BarChart2, Zap } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts"
import { useAppContext } from "../../context/AppContext"

export default function AuctionSimulator() {
  const { state, selectSlot, startAuction, reset } = useAuction()
  const { globalSlots, recordAuctionResult } = useAppContext()
  
  // Auto-select first slot on mount if none selected
  useEffect(() => {
    if (!state.selectedSlot && globalSlots.length > 0) {
      selectSlot(globalSlots.find(s => s.status === 'available') || globalSlots[0])
    }
  }, [globalSlots])

  // When auction completes, notify global context
  useEffect(() => {
    if (state.phase === 'complete' && state.winner) {
      recordAuctionResult(state.winner, state.selectedSlot)
    }
  }, [state.phase, state.winner])

  const isRunning = state.phase === 'running' || state.phase === 'calculating'
  const isComplete = state.phase === 'complete'

  // Prepare data for the Live Bid Chart (showing the state of the Priority Queue)
  const chartData = useMemo(() => {
    if (!state.heap || state.heap.length === 0) return []
    // To show how the heap is structuring it, we could just plot the heap array directly,
    // or we can sort it for the visual chart so it looks like a leaderboard
    return [...state.heap].sort((a, b) => b.amount - a.amount)
  }, [state.heap])

  return (
    <div className="space-y-6 flex flex-col min-h-full pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Gavel className="text-accent" /> Live RTB Auction Simulator
          </h1>
          <p className="text-textSecondary mt-1">Real-time bidding engine powered by a Max-Heap Priority Queue.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Priority Queue + All Features]
        </Badge>
      </div>

      <div className="flex items-center justify-between bg-surface p-4 rounded-lg border border-border shadow-sm">
        <div className="flex items-center gap-4">
          <div className="text-sm font-semibold text-textMuted uppercase tracking-wider">Target Ad Slot</div>
          {state.selectedSlot && (
            <Badge variant="outline" className="text-sm py-1 px-3 border-accent/30 bg-accent/5 text-textPrimary">
              <span className="text-textMuted mr-2">{state.selectedSlot.id}</span>
              {state.selectedSlot.site} ({state.selectedSlot.size})
            </Badge>
          )}
        </div>
        
        <div className="flex gap-3">
          <Button 
            onClick={reset} 
            variant="outline" 
            disabled={isRunning}
            className="border-border text-textSecondary hover:text-textPrimary"
          >
            <RefreshCw size={16} className="mr-2" /> Reset Engine
          </Button>
          <Button 
            onClick={startAuction} 
            disabled={isRunning || !state.selectedSlot}
            className={`
              text-white transition-all duration-300
              ${isRunning ? 'bg-surface2 text-textMuted border border-border' : 'bg-accent hover:bg-accentDim shadow-[0_0_20px_rgba(99,102,241,0.4)]'}
            `}
          >
            {isRunning ? (
              <><Zap size={16} className="mr-2 animate-pulse text-amber" /> Auction in Progress...</>
            ) : (
              <><Play size={16} className="mr-2" /> Start Live Auction</>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left Column: Bidders Grid */}
        <div className="col-span-2 space-y-6">
          <Card className="bg-surface border-border min-h-[400px]">
            <CardHeader className="pb-2 border-b border-border/50 mb-4">
              <CardTitle className="text-lg flex justify-between items-center">
                <span>Participating Bidders (DSPs)</span>
                {state.phase === 'calculating' && (
                  <Badge className="bg-amber/20 text-amber border-amber/30 animate-pulse">
                    Computing Max-Heap...
                  </Badge>
                )}
                {isComplete && (
                  <Badge className="bg-green/20 text-green border-green/30">
                    Auction Concluded
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {state.bidders.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-textMuted italic bg-surface2/30 rounded-lg border border-dashed border-border">
                  <Gavel size={48} className="mb-4 opacity-20" />
                  <p>Click "Start Live Auction" to begin.</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {state.bidders.map((bidder, i) => (
                    <BidderCard 
                      key={bidder.name + i} 
                      bidder={bidder} 
                      isWinner={isComplete && state.winner?.bidderName === bidder.name}
                      isLoser={isComplete && state.winner?.bidderName !== bidder.name}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Priority Queue Chart */}
        <div className="col-span-1 flex flex-col gap-6">
          <Card className="bg-surface border-border flex-1 flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart2 className="text-accent" size={20} /> Live Priority Queue
              </CardTitle>
              <CardDescription>Max-Heap updating in real-time O(log N).</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 min-h-[250px]">
              {chartData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-textMuted text-sm italic">
                  Waiting for bids...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
                    <XAxis type="number" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                    <YAxis dataKey="bidderName" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} width={70} />
                    <Tooltip 
                      cursor={{ fill: '#1A1A26' }}
                      contentStyle={{ backgroundColor: '#12121A', borderColor: '#2A2A3D', borderRadius: '8px' }}
                      itemStyle={{ fontWeight: 'bold' }}
                      formatter={(val) => [`$${val.toFixed(2)}`, 'Bid Amount']}
                    />
                    {/* If complete, show the floor price */}
                    {state.selectedSlot && (
                      <ReferenceLine x={state.selectedSlot.cpm} stroke="#EF4444" strokeDasharray="3 3" label={{ position: 'top', value: 'Floor', fill: '#EF4444', fontSize: 10 }} />
                    )}
                    <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                      {chartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={isComplete && index === 0 ? "#22C55E" : entry.color} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <div className="p-4 bg-brand-background rounded-lg border border-border">
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent"></span>
              DSA Highlight: Priority Queue
            </h4>
            <p className="text-xs text-textSecondary leading-relaxed">
              As bids arrive asynchronously over the network, they are inserted into a Max-Heap ($O(\log N)$). When the auction timer ends, the highest bid is determined instantly using `extractMax()` ($O(\log N)$). This guarantees the publisher always gets the highest paying ad efficiently.
            </p>
          </div>
        </div>
      </div>

      {/* Full width Log */}
      <AuctionLog log={state.auctionLog} />

    </div>
  )
}
