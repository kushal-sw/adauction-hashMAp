import { Card, CardContent } from "@/components/ui/login-card-1"
import { Building2, Check, Clock, X } from "lucide-react"

export default function BidderCard({ bidder, isWinner, isLoser }) {
  const isWaiting = bidder.status === 'waiting'
  
  return (
    <Card className={`
      relative overflow-hidden transition-all duration-500
      ${isWinner ? "border-green shadow-[0_0_20px_rgba(34,197,94,0.3)] bg-green/5 transform scale-105" : 
        isLoser ? "border-border/50 bg-brand-background/50 opacity-60" : 
        isWaiting ? "border-border bg-surface" : "border-accent/50 bg-surface2"}
    `}>
      <CardContent className="p-4 flex flex-col items-center text-center">
        <div 
          className="w-12 h-12 rounded-full flex items-center justify-center mb-3 text-white transition-all duration-500"
          style={{ 
            backgroundColor: isLoser ? '#475569' : bidder.color,
            filter: isWinner ? 'drop-shadow(0 0 8px currentColor)' : 'none'
          }}
        >
          {isWinner ? <Check size={24} /> : isLoser ? <X size={24} /> : <Building2 size={24} />}
        </div>
        
        <h3 className={`font-bold ${isWinner ? 'text-green' : isLoser ? 'text-textMuted' : 'text-textPrimary'}`}>
          {bidder.name}
        </h3>
        
        <div className="mt-4 w-full">
          {isWaiting ? (
            <div className="flex flex-col items-center text-textMuted animate-pulse">
              <Clock size={16} className="mb-1" />
              <span className="text-xs uppercase tracking-widest font-semibold">Computing</span>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-[10px] text-textMuted uppercase tracking-widest mb-1">Bid Placed</span>
              <span className={`text-2xl font-mono font-bold ${isWinner ? 'text-green' : isLoser ? 'text-textMuted' : 'text-accent'}`}>
                ${bidder.currentBid?.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {isWinner && (
          <div className="absolute top-0 left-0 w-full bg-green text-black text-[10px] font-bold uppercase py-0.5 tracking-widest">
            Winner
          </div>
        )}
      </CardContent>
    </Card>
  )
}
