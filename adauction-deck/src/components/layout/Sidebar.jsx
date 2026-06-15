import { NavLink } from "react-router-dom"
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  History, 
  ListOrdered, 
  Users, 
  TrendingUp, 
  Share2, 
  Route, 
  Database,
  Gavel
} from "lucide-react"

const NAV_ITEMS = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Ad Slot Map", path: "/ad-slot-map", icon: MapIcon },
  { name: "Spending History", path: "/spending-history", icon: History },
  { name: "Bid Queue", path: "/bid-queue", icon: ListOrdered },
  { name: "Audience Checker", path: "/audience-checker", icon: Users },
  { name: "Profitability Sorter", path: "/profitability-sorter", icon: TrendingUp },
  { name: "Publisher Hub", path: "/publisher-hub", icon: Share2 },
  { name: "Delivery Route", path: "/delivery-route", icon: Route },
  { name: "Image Balancer", path: "/image-balancer", icon: Database },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-surface2 border-r border-border h-full flex flex-col">
      <div className="p-4 flex items-center gap-3 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white font-bold">
          A
        </div>
        <h1 className="font-bold text-lg text-textPrimary tracking-tight">AdAuction Deck</h1>
      </div>

      <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
        <div className="text-xs font-semibold text-textMuted uppercase tracking-wider mb-2 mt-4 px-2">Overview</div>
        {NAV_ITEMS.slice(0, 1).map((item) => (
          <NavItem key={item.path} item={item} />
        ))}

        <div className="text-xs font-semibold text-textMuted uppercase tracking-wider mb-2 mt-6 px-2">Core Features</div>
        {NAV_ITEMS.slice(1, 9).map((item) => (
          <NavItem key={item.path} item={item} />
        ))}

        <div className="mt-auto pt-6">
          <NavLink
            to="/simulator"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-md transition-colors ${
                isActive 
                  ? "bg-accent/10 text-accent font-medium border border-accent/20" 
                  : "text-textSecondary hover:bg-surface hover:text-textPrimary border border-transparent"
              }`
            }
          >
            <Gavel size={20} className="text-accent" />
            <span className="font-semibold text-accent">Auction Simulator</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  )
}

function NavItem({ item }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
          isActive 
            ? "bg-surface text-textPrimary font-medium" 
            : "text-textSecondary hover:bg-surface hover:text-textPrimary"
        }`
      }
    >
      <Icon size={18} />
      <span>{item.name}</span>
    </NavLink>
  )
}
