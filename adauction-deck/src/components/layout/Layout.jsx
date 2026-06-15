import Sidebar from "./Sidebar"
import TopBar from "./TopBar"
import { Toaster } from "@/components/ui/toaster"

export default function Layout({ children }) {
  return (
    <div className="flex h-screen bg-brand-background text-textPrimary overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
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
