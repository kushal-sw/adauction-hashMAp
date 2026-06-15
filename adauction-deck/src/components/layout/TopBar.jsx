import { Bell, Search } from "lucide-react"

export default function TopBar() {
  return (
    <header className="h-16 border-b border-border bg-brand-background flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-textMuted" />
          <input
            type="text"
            placeholder="Search resources..."
            className="h-9 w-64 rounded-md border border-border bg-surface pl-9 pr-4 text-sm text-textPrimary placeholder:text-textMuted focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-border">
          <div className="w-2 h-2 rounded-full bg-green animate-pulse"></div>
          <span className="text-xs font-medium text-textSecondary">System Live</span>
        </div>
        
        <button className="p-2 text-textSecondary hover:text-textPrimary transition-colors relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent"></span>
        </button>
        
        <div className="w-8 h-8 rounded-full bg-surface2 border border-border flex items-center justify-center">
          <span className="text-sm font-medium">U</span>
        </div>
      </div>
    </header>
  )
}
