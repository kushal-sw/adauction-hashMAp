import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/login-card-1"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Users, Plus, X, Fingerprint, Zap, RefreshCw } from "lucide-react"
import { getNextRandomUser } from "../../utils/apiCache"

const DEFAULT_TARGET_TRAITS = ["tech-enthusiast", "age-25-34", "india", "mobile-user", "high-income"]

export default function AudienceChecker() {
  // Target Audience Set
  const [targetSet, setTargetSet] = useState(new Set(DEFAULT_TARGET_TRAITS))
  const [newTrait, setNewTrait] = useState("")

  // User Profile
  const [userProfileInput, setUserProfileInput] = useState("tech-enthusiast, india, desktop-user, gamer")
  const [matchResult, setMatchResult] = useState(null)
  const [matchThreshold, setMatchThreshold] = useState(50) // percentage
  const [checkTime, setCheckTime] = useState(null)
  const [isFetchingUser, setIsFetchingUser] = useState(false)

  const handleFetchRandomUser = async () => {
    setIsFetchingUser(true)
    const user = await getNextRandomUser()
    setIsFetchingUser(false)

    if (user) {
      const traits = []
      // Map user data to traits
      if (user.gender) traits.push(user.gender)
      if (user.location && user.location.country) traits.push(user.location.country.toLowerCase().replace(/\s+/g, '-'))
      if (user.dob && user.dob.age) {
        if (user.dob.age < 25) traits.push("age-18-24")
        else if (user.dob.age < 35) traits.push("age-25-34")
        else if (user.dob.age < 45) traits.push("age-35-44")
        else traits.push("age-45-plus")
      }
      traits.push(Math.random() > 0.5 ? "mobile-user" : "desktop-user")
      traits.push(Math.random() > 0.5 ? "tech-enthusiast" : "sports-fan")
      
      setUserProfileInput(traits.join(", "))
    }
  }

  const handleAddTrait = (e) => {
    e.preventDefault()
    if (!newTrait.trim()) return
    const formattedTrait = newTrait.trim().toLowerCase().replace(/\s+/g, '-')
    const newSet = new Set(targetSet)
    newSet.add(formattedTrait)
    setTargetSet(newSet)
    setNewTrait("")
  }

  const handleRemoveTrait = (trait) => {
    const newSet = new Set(targetSet)
    newSet.delete(trait)
    setTargetSet(newSet)
  }

  const handleCheckMatch = () => {
    const start = performance.now()
    
    // Parse user input into a Set
    const userTraitsArray = userProfileInput.split(',').map(t => t.trim().toLowerCase().replace(/\s+/g, '-')).filter(Boolean)
    const userSet = new Set(userTraitsArray)

    // Compute Intersection using Sets (O(min(m, n)))
    const matchedTraits = new Set()
    for (const trait of userSet) {
      if (targetSet.has(trait)) { // O(1) lookup
        matchedTraits.add(trait)
      }
    }

    const end = performance.now()
    setCheckTime((end - start).toFixed(4))

    const overlapPercentage = targetSet.size > 0 ? (matchedTraits.size / targetSet.size) * 100 : 0
    
    let status = "NO_MATCH"
    if (overlapPercentage >= matchThreshold) status = "MATCH"
    else if (overlapPercentage > 0) status = "PARTIAL_MATCH"

    setMatchResult({
      overlapPercentage: Math.round(overlapPercentage),
      matched: Array.from(matchedTraits),
      unmatchedTarget: Array.from(targetSet).filter(t => !matchedTraits.has(t)),
      status,
      userSize: userSet.size
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="text-accent" /> Audience Match Checker
          </h1>
          <p className="text-textSecondary mt-1">Instantly verify user profiles against targeting criteria using Hash Sets.</p>
        </div>
        <Badge variant="outline" className="bg-surface2 text-accent border-accent/20">
          [Hash Set]
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Target Audience Definition */}
        <Card className="bg-surface border-border">
          <CardHeader>
            <CardTitle className="text-lg">Target Audience (Set A)</CardTitle>
            <CardDescription>Define the exact traits required to show this ad.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddTrait} className="flex gap-2 mb-6">
              <Input 
                value={newTrait}
                onChange={(e) => setNewTrait(e.target.value)}
                placeholder="Add trait (e.g., ios-user)" 
                className="bg-surface2 border-border"
              />
              <Button type="submit" variant="secondary" className="bg-surface2 hover:bg-surface border border-border">
                <Plus size={16} />
              </Button>
            </form>

            <div className="flex flex-wrap gap-2 p-4 rounded-md bg-surface2 border border-border min-h-[120px] content-start">
              {targetSet.size === 0 && <span className="text-textMuted text-sm italic">Set is empty. Add traits above.</span>}
              {Array.from(targetSet).map(trait => (
                <Badge key={trait} className="bg-accent/20 text-accent hover:bg-accent/30 pr-1 flex items-center gap-1 border-accent/30 py-1">
                  {trait}
                  <div 
                    role="button" 
                    onClick={() => handleRemoveTrait(trait)}
                    className="p-0.5 rounded-full hover:bg-accent/40 cursor-pointer transition-colors"
                  >
                    <X size={12} />
                  </div>
                </Badge>
              ))}
            </div>
            <div className="mt-2 text-xs text-textMuted text-right">Set Size: {targetSet.size} traits</div>
          </CardContent>
        </Card>

        {/* User Profile Checker */}
        <Card className="bg-surface border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Incoming User Profile (Set B)</CardTitle>
              <CardDescription>Simulate a visitor and compute Set Intersection.</CardDescription>
            </div>
            <Button 
              onClick={handleFetchRandomUser} 
              variant="outline" 
              className="border-border hover:bg-surface text-textSecondary h-8 text-xs"
              disabled={isFetchingUser}
            >
              <RefreshCw className={`w-3 h-3 mr-2 ${isFetchingUser ? 'animate-spin' : ''}`} />
              Random API User
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-textSecondary font-medium mb-1 block">User Traits (comma separated)</label>
                <textarea 
                  className="w-full h-24 bg-surface2 border border-border rounded-md p-3 text-sm focus:outline-none focus:ring-1 focus:ring-accent resize-none font-mono"
                  value={userProfileInput}
                  onChange={(e) => setUserProfileInput(e.target.value)}
                  placeholder="tech-enthusiast, mobile-user, gamer..."
                />
              </div>

              <div className="flex items-center gap-4 bg-surface2 p-3 rounded-md border border-border">
                <div className="flex-1">
                  <div className="text-xs font-medium mb-2">Match Threshold: {matchThreshold}%</div>
                  <input 
                    type="range" 
                    min="1" 
                    max="100" 
                    value={matchThreshold}
                    onChange={(e) => setMatchThreshold(parseInt(e.target.value))}
                    className="w-full accent-accent"
                  />
                </div>
                <Button onClick={handleCheckMatch} className="bg-accent hover:bg-accentDim text-white h-full px-6">
                  Check Match <Zap size={16} className="ml-2" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Panel */}
      {matchResult && (
        <Card className={`border-2 overflow-hidden transition-colors duration-500
          ${matchResult.status === "MATCH" ? "border-green/50 bg-green/5" : 
            matchResult.status === "PARTIAL_MATCH" ? "border-amber/50 bg-amber/5" : 
            "border-red/50 bg-red/5"}
        `}>
          <div className={`py-3 px-6 text-center font-bold tracking-widest flex items-center justify-center gap-2
             ${matchResult.status === "MATCH" ? "bg-green text-black" : 
               matchResult.status === "PARTIAL_MATCH" ? "bg-amber text-black" : 
               "bg-red text-white"}
          `}>
            {matchResult.status === "MATCH" && "✅ QUALIFIED FOR AD (MATCH)"}
            {matchResult.status === "PARTIAL_MATCH" && "⚠️ UNDER THRESHOLD (PARTIAL MATCH)"}
            {matchResult.status === "NO_MATCH" && "❌ DISQUALIFIED (NO MATCH)"}
          </div>
          
          <CardContent className="p-6 grid grid-cols-3 gap-6 bg-surface border-t border-border">
            <div className="col-span-1 flex flex-col justify-center items-center p-4 rounded-lg bg-surface2 border border-border">
              <div className="text-4xl font-bold mb-2">
                {matchResult.overlapPercentage}%
              </div>
              <div className="text-xs text-textMuted uppercase tracking-wider">Trait Overlap</div>
              <div className="text-[10px] text-accent font-mono mt-4">Computed in {checkTime}ms</div>
            </div>

            <div className="col-span-2 grid grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-green mb-3 flex items-center gap-2">
                  <Fingerprint size={16} /> Matched Traits (Intersection)
                </h4>
                {matchResult.matched.length === 0 ? (
                  <div className="text-sm text-textMuted italic">No overlapping traits.</div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {matchResult.matched.map(t => (
                      <Badge key={t} className="bg-green/10 text-green border-green/20">{t}</Badge>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-sm font-semibold text-red mb-3 flex items-center gap-2">
                  <X size={16} /> Missing Target Traits
                </h4>
                {matchResult.unmatchedTarget.length === 0 ? (
                  <div className="text-sm text-textMuted italic">User has all required traits!</div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {matchResult.unmatchedTarget.map(t => (
                      <Badge key={t} className="bg-surface2 text-textMuted border-border line-through">{t}</Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="p-4 bg-brand-background rounded-lg border border-border mt-8">
        <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent"></span>
          DSA Highlight: Hash Set Intersection
        </h4>
        <p className="text-xs text-textSecondary leading-relaxed">
          Using a Hash Set to store targeting criteria allows for O(1) lookups via `set.has()`. Computing the intersection between the Target Set (size N) and User Set (size M) takes O(min(M, N)) time. This approach makes audience matching incredibly fast, which is critical when processing thousands of bid requests per second in real-time bidding.
        </p>
      </div>
    </div>
  )
}
