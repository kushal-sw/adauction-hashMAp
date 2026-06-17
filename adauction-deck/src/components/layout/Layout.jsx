import { Toaster } from "@/components/ui/toaster"
import StaggeredMenu from "../../component/ui/StaggeredMenu"

const NAV_ITEMS = [
  { label: "Dashboard", link: "/" },
  { label: "Ad Slot Map", link: "/ad-slot-map" },
  { label: "Spending History", link: "/spending-history" },
  { label: "Bid Queue", link: "/bid-queue" },
  { label: "Audience Checker", link: "/audience-checker" },
  { label: "Profitability Sorter", link: "/profitability-sorter" },
  { label: "Publisher Hub", link: "/publisher-hub" },
  { label: "Delivery Route", link: "/delivery-route" },
  { label: "Image Balancer", link: "/image-balancer" },
  { label: "Auction Simulator", link: "/simulator" }
];

export default function Layout({ children }) {
  return (
    <div className="flex h-screen bg-transparent text-textPrimary overflow-hidden font-sans">
      <StaggeredMenu isFixed={true} items={NAV_ITEMS} logoUrl="" openMenuButtonColor="#000" />
      <div className="flex-1 flex flex-col min-w-0 pt-16">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
      <Toaster />
    </div>
  )
}
