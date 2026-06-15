import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, ChevronRight } from "lucide-react"

export default function AuctionLog({ log }) {
  if (!log || log.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-textMuted text-sm italic border-t border-border mt-4 pt-8">
        No auction history. Start an auction to see logs here.
      </div>
    )
  }

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold mb-4 text-textSecondary uppercase tracking-wider px-2">Auction History Log</h3>
      <ScrollArea className="h-64 rounded-md border border-border bg-surface/50">
        <div className="p-4 space-y-3">
          {log.map((entry) => (
            <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg bg-surface2 border border-border">
              <div className="mt-0.5">
                <CheckCircle2 size={16} className="text-green" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <div className="text-sm font-semibold text-textPrimary flex items-center gap-2">
                    Auction Complete
                    <Badge variant="outline" className="text-[10px] py-0 px-1 border-border font-mono">{entry.slot?.id || "N/A"}</Badge>
                  </div>
                  <span className="text-xs text-textMuted font-mono">{entry.timestamp}</span>
                </div>
                <div className="text-xs text-textSecondary flex items-center gap-2">
                  <span>{entry.participants} Bidders</span>
                  <ChevronRight size={12} className="text-textMuted" />
                  <span className="text-green font-bold flex items-center gap-1">
                    Winner: {entry.winner.bidderName}
                    <Badge className="bg-green/10 text-green border-green/20 ml-1 font-mono">${entry.winner.amount.toFixed(2)}</Badge>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
