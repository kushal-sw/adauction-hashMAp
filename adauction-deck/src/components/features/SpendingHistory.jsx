import { useState, useRef } from "react"
import Stack from "../../utils/stack"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { History, Undo2, ArrowDownToLine, HandCoins } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAppContext } from "../../context/AppContext"

export default function SpendingHistory() {
  const { globalBudget, globalStackArray, pushBudget, popBudget } = useAppContext()
  const [newBudgetInput, setNewBudgetInput] = useState("")
  
  const { toast } = useToast()

  const handleUpdate = (e) => {
    e.preventDefault()
    if (!newBudgetInput) return
    
    const budgetVal = parseFloat(newBudgetInput)
    if (isNaN(budgetVal)) return

    pushBudget(globalBudget, budgetVal)
    setNewBudgetInput("")

    toast({
      title: "Budget Updated",
      description: `Old budget ($${globalBudget}) pushed to Stack.`,
    })
  }

  const handleUndo = () => {
    const poppedItem = popBudget()
    if (!poppedItem) return

    toast({
      title: "Undo Successful",
      description: `Popped $${poppedItem.value} from Stack.`,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <History className="text-accent" /> Spending Limit History
          </h1>
          <p className="text-textSecondary mt-1">Undo budget changes easily using a LIFO Stack.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Stack]
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Control Panel */}
        <div className="space-y-6">
          <Card className="bg-surface border-border overflow-hidden">
            <div className="bg-accent/10 p-6 flex flex-col items-center justify-center border-b border-border">
              <div className="text-sm text-textSecondary uppercase tracking-widest font-semibold mb-2">Current Daily Budget</div>
              <div className="text-5xl font-bold text-accent flex items-center gap-2">
                <HandCoins size={40} className="text-accent/60" />
                ${globalBudget.toFixed(2)}
              </div>
            </div>
            <CardContent className="p-6">
              <form onSubmit={handleUpdate} className="flex gap-3 mb-6">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-textMuted">$</span>
                  <Input 
                    type="number"
                    step="100"
                    value={newBudgetInput}
                    onChange={(e) => setNewBudgetInput(e.target.value)}
                    placeholder="New budget amount..." 
                    className="pl-7 bg-surface2 border-border"
                  />
                </div>
                <Button type="submit" className="bg-accent hover:bg-accentDim text-white">
                  Update Budget
                </Button>
              </form>

              <div className="flex items-center justify-between p-4 rounded-lg bg-surface2 border border-border">
                <div>
                  <div className="font-medium text-sm">Undo Last Change</div>
                  <div className="text-xs text-textMuted">Restores the previous budget value.</div>
                </div>
                <Button 
                  onClick={handleUndo} 
                  disabled={globalStackArray.length === 0}
                  variant="outline" 
                  className="border-border hover:bg-surface text-textPrimary disabled:opacity-50"
                >
                  <Undo2 className="w-4 h-4 mr-2" /> Undo
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="p-4 bg-brand-background rounded-lg border border-border">
            <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent"></span>
              DSA Highlight: Stack (LIFO)
            </h4>
            <p className="text-xs text-textSecondary leading-relaxed">
              A Stack operates on a Last-In-First-Out (LIFO) principle. It provides O(1) time complexity for both `push()` and `pop()` operations, making it perfectly suited for undo features where the most recent action must be reverted first.
            </p>
          </div>
        </div>

        {/* Visual Stack */}
        <Card className="bg-surface border-border flex flex-col">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <ArrowDownToLine className="w-5 h-5 text-accent" /> Visual Stack
              </CardTitle>
              <Badge variant="outline" className="text-textMuted">
                Depth: {globalStackArray.length}
              </Badge>
            </div>
            <CardDescription>Newest values are pushed to the top.</CardDescription>
          </CardHeader>
          
          <CardContent className="flex-1 p-6 flex flex-col justify-end bg-brand-background/50 overflow-hidden relative">
            {globalStackArray.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-textMuted text-sm italic">
                Stack is empty. Update budget to push values.
              </div>
            ) : (
              <div className="flex flex-col-reverse gap-2 overflow-y-auto">
                {globalStackArray.map((item, index) => {
                  const isTop = index === globalStackArray.length - 1;
                  return (
                    <div 
                      key={item.id} 
                      className={`
                        p-4 rounded-md border flex items-center justify-between transition-all duration-300
                        ${isTop 
                          ? "bg-surface2 border-accent shadow-[0_0_15px_rgba(99,102,241,0.2)] transform scale-100 opacity-100" 
                          : "bg-surface border-border opacity-70 transform scale-95"
                        }
                      `}
                    >
                      <div>
                        <div className={`font-mono text-xl font-bold ${isTop ? "text-accent" : "text-textPrimary"}`}>
                          ${item.value.toFixed(2)}
                        </div>
                        <div className="text-xs text-textMuted flex items-center gap-1 mt-1">
                          <span>{item.timestamp}</span>
                        </div>
                      </div>
                      
                      {isTop && (
                        <Badge className="bg-accent/10 text-accent border-accent/20">
                          TOP (Next to pop)
                        </Badge>
                      )}
                      {!isTop && (
                        <div className="text-xs text-textMuted font-mono">↓ pushed</div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            
            {/* Stack Base UI */}
            <div className="mt-4 border-t-4 border-b-4 border-border h-4 w-full rounded-sm opacity-50"></div>
            <div className="text-center text-xs text-textMuted mt-2 font-mono uppercase tracking-widest">Stack Base</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
