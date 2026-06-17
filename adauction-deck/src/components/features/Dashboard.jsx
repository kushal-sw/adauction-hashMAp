import { useAppContext } from "../../context/AppContext"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { MapIcon, History, ListOrdered, Share2, TrendingUp, Gavel, HandCoins } from "lucide-react"

const MODULES = [
  { n: "Ad Slot Map", icon: MapIcon, dsa: "Hash Map" },
  { n: "Spending History", icon: History, dsa: "Stack" },
  { n: "Bid Queue", icon: ListOrdered, dsa: "Queue" },
  { n: "Profit Sorter", icon: TrendingUp, dsa: "Heap Sort" },
  { n: "Publisher Hub", icon: Share2, dsa: "Linked List" }
]
export default function Dashboard() {
  const { globalSlots, globalBudget, auctionCount, lastWinner, globalStackArray } = useAppContext()

  const availableSlots = globalSlots.filter(s => s.status === 'available').length
  const occupiedSlots = globalSlots.length - availableSlots

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3 text-textPrimary">
            <div className="w-3 h-3 bg-accent rounded-[2px]" /> System Dashboard
          </h1>
          <p className="text-textSecondary mt-1">Real-time overview of the AdTech Exchange Data Structures.</p>
        </div>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-surface border-border">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-textMuted uppercase">Auctions Run</div>
              <div className="text-2xl font-bold mt-1 text-accent">{auctionCount}</div>
            </div>
            <Gavel className="w-8 h-8 text-accent/20" />
          </CardContent>
        </Card>
        <Card className="bg-surface border-border">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-textMuted uppercase">Available Slots</div>
              <div className="text-2xl font-bold mt-1 text-green">{availableSlots}</div>
            </div>
            <MapIcon className="w-8 h-8 text-green/20" />
          </CardContent>
        </Card>
        <Card className="bg-surface border-border">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-textMuted uppercase">Occupied Slots</div>
              <div className="text-2xl font-bold mt-1 text-red">{occupiedSlots}</div>
            </div>
            <MapIcon className="w-8 h-8 text-red/20" />
          </CardContent>
        </Card>
        <Card className="bg-surface border-border">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-sm text-textMuted uppercase">Global Budget</div>
              <div className="text-2xl font-bold mt-1 text-amber">${globalBudget.toFixed(2)}</div>
            </div>
            <HandCoins className="w-8 h-8 text-amber/20" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card className="col-span-2 bg-surface border-border">
          <CardHeader>
            <CardTitle className="text-lg">Recent Integrations</CardTitle>
            <CardDescription>How the Data Structures interact globally.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-lg border border-border bg-surface2">
              <div className="p-3 bg-accent/10 text-accent rounded-full"><Gavel size={20} /></div>
              <div className="flex-1">
                <div className="font-bold">Last Auction Winner</div>
                <div className="text-sm text-textSecondary">
                  {lastWinner ? `${lastWinner.bidderName} won for $${lastWinner.amount.toFixed(2)}` : "No auctions run yet."}
                </div>
              </div>
              <Badge variant="outline" className="border-accent text-accent">Priority Queue</Badge>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-lg border border-border bg-surface2">
              <div className="p-3 bg-red/10 text-red rounded-full"><MapIcon size={20} /></div>
              <div className="flex-1">
                <div className="font-bold">Slot Occupancy Sync</div>
                <div className="text-sm text-textSecondary">
                  When an auction completes, the target slot is marked "occupied" in the Hash Map in O(1) time.
                </div>
              </div>
              <Badge variant="outline" className="border-red text-red">Hash Map</Badge>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-lg border border-border bg-surface2">
              <div className="p-3 bg-amber/10 text-amber rounded-full"><HandCoins size={20} /></div>
              <div className="flex-1">
                <div className="font-bold">Budget Deduction</div>
                <div className="text-sm text-textSecondary">
                  The winning bid amount is deducted from the Global Budget, and the old budget is pushed to the History Stack. (Depth: {globalStackArray.length})
                </div>
              </div>
              <Badge variant="outline" className="border-amber text-amber">Stack</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1 bg-surface border-border">
          <CardHeader>
            <CardTitle className="text-lg">Project Modules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {MODULES.map(mod => (
              <div key={mod.n} className="flex justify-between items-center p-2 text-sm border-b border-border/50 last:border-0">
                <div className="flex items-center gap-2">
                  <mod.icon size={14} className="text-textMuted" /> {mod.n}
                </div>
                <span className="text-xs text-textMuted">{mod.dsa}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
