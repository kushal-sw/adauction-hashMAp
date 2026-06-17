import { useState, useMemo } from "react"
import { mockCampaigns } from "../../data/mockData"
import MaxHeap from "../../utils/priorityQueue"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TrendingUp, Crown, ArrowUpDown, Plus } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts"

const calculateRPM = (revenue, impressions) => {
  return impressions > 0 ? (revenue / impressions) * 1000 : 0
}

export default function ProfitabilitySorter() {
  const [campaigns, setCampaigns] = useState(
    mockCampaigns.map(c => ({
      ...c,
      rpm: calculateRPM(c.revenue, c.impressions)
    }))
  )
  const [isSorted, setIsSorted] = useState(false)
  const [sortOrder, setSortOrder] = useState("desc") // desc = high to low

  // Form state
  const [newName, setNewName] = useState("")
  const [newImpressions, setNewImpressions] = useState("")
  const [newRevenue, setNewRevenue] = useState("")

  const handleSort = () => {
    // 1. Build Heap
    const heap = new MaxHeap((a, b) => a.rpm - b.rpm)
    campaigns.forEach(c => heap.insert(c))

    // 2. Extract Max sequentially (Heap Sort)
    const sorted = []
    while (!heap.isEmpty()) {
      sorted.push(heap.extractMax())
    }

    // 3. Apply order
    if (sortOrder === "asc") {
      sorted.reverse()
    }

    setCampaigns(sorted)
    setIsSorted(true)
  }

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === "desc" ? "asc" : "desc")
    if (isSorted) {
      setCampaigns(prev => [...prev].reverse())
    }
  }

  const handleAddCampaign = (e) => {
    e.preventDefault()
    if (!newName || !newImpressions || !newRevenue) return

    const newCampaign = {
      id: Math.random(),
      name: newName,
      impressions: parseInt(newImpressions),
      revenue: parseFloat(newRevenue),
      status: "active",
      rpm: calculateRPM(parseFloat(newRevenue), parseInt(newImpressions))
    }

    setCampaigns(prev => [...prev, newCampaign])
    setIsSorted(false)
    setNewName("")
    setNewImpressions("")
    setNewRevenue("")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="text-accent" /> Profitability Sorter
          </h1>
          <p className="text-textSecondary mt-1">Rank campaigns by RPM (Revenue Per Mille) using Heap Sort.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Heap / Priority Queue]
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card className="bg-surface border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg">Campaign Performance</CardTitle>
                <CardDescription>O(n log n) sorting by efficiency.</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button onClick={toggleSortOrder} variant="outline" className="border-border text-textSecondary hover:text-textPrimary hover:bg-surface2">
                  <ArrowUpDown size={16} className="mr-2" />
                  {sortOrder === "desc" ? "High to Low" : "Low to High"}
                </Button>
                <Button onClick={handleSort} className="bg-accent hover:bg-accentDim text-white">
                  Run Heap Sort
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border border-border overflow-hidden">
                <Table>
                  <TableHeader className="bg-surface2">
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-textMuted">Campaign</TableHead>
                      <TableHead className="text-textMuted text-right">Impressions</TableHead>
                      <TableHead className="text-textMuted text-right">Revenue</TableHead>
                      <TableHead className="text-textPrimary font-bold text-right bg-accent/5">RPM</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {campaigns.map((c, idx) => (
                      <TableRow key={c.id} className="border-border hover:bg-surface2/50 transition-colors">
                        <TableCell className="font-medium flex items-center gap-2">
                          {isSorted && sortOrder === "desc" && idx === 0 && (
                            <Crown size={16} className="text-amber" />
                          )}
                          {c.name}
                        </TableCell>
                        <TableCell className="text-right text-textSecondary">{c.impressions.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-green">${c.revenue.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-mono font-bold bg-accent/5 text-accent">
                          ${c.rpm.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Visualization */}
          <Card className="bg-surface border-border">
            <CardHeader>
              <CardTitle className="text-lg">RPM Visualization</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={campaigns} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip 
                      cursor={{ fill: '#F1F5F9' }}
                      contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: '8px', color: '#0F172A' }}
                      itemStyle={{ color: '#312E81', fontWeight: 'bold' }}
                      formatter={(val) => [`$${val.toFixed(2)}`, 'RPM']}
                    />
                    <Bar dataKey="rpm" radius={[4, 4, 0, 0]}>
                      {campaigns.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={isSorted && sortOrder === "desc" && index === 0 ? "#F59E0B" : "#6366F1"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="bg-surface border-border">
            <CardHeader>
              <CardTitle className="text-lg">Add Campaign</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddCampaign} className="space-y-4">
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Name</label>
                  <Input 
                    required 
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Promo_2026" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Impressions</label>
                  <Input 
                    required 
                    type="number"
                    value={newImpressions}
                    onChange={(e) => setNewImpressions(e.target.value)}
                    placeholder="100000" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <div>
                  <label className="text-xs text-textSecondary font-medium mb-1 block">Revenue ($)</label>
                  <Input 
                    required 
                    type="number" 
                    step="0.01"
                    value={newRevenue}
                    onChange={(e) => setNewRevenue(e.target.value)}
                    placeholder="250.00" 
                    className="bg-surface2 border-border" 
                  />
                </div>
                <Button type="submit" className="w-full bg-surface2 hover:bg-border text-textPrimary border border-border mt-2">
                  <Plus className="w-4 h-4 mr-2" /> Insert into List
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="p-4 bg-brand-background rounded-lg border border-border">
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent"></span>
              DSA Highlight: Heap Sort
            </h4>
            <p className="text-xs text-textSecondary leading-relaxed">
              Heap Sort works by inserting all elements into a Max-Heap ($O(N \log N)$), and then repeatedly extracting the maximum element ($O(N \log N)$). It is an in-place algorithm that guarantees $O(N \log N)$ time complexity, perfect for finding the most profitable campaigns to prioritize.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
