import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Layout from "./components/layout/Layout"
import { AppProvider } from "./context/AppContext"

// Dashboard
import Dashboard from "./components/features/Dashboard"

// Features
import AdSlotMap from "./components/features/AdSlotMap"
import SpendingHistory from "./components/features/SpendingHistory"
import BidRequestQueue from "./components/features/BidRequestQueue"
import AudienceChecker from "./components/features/AudienceChecker"
import ProfitabilitySorter from "./components/features/ProfitabilitySorter"
import PublisherLinkHub from "./components/features/PublisherLinkHub"
import DeliveryRoute from "./components/features/DeliveryRoute"
import ImageBalancer from "./components/features/ImageBalancer"
import AuctionSimulator from "./components/simulator/AuctionSimulator"


function App() {
  return (
    <AppProvider>

      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/ad-slot-map" element={<AdSlotMap />} />
            <Route path="/spending-history" element={<SpendingHistory />} />
            <Route path="/bid-queue" element={<BidRequestQueue />} />
            <Route path="/audience-checker" element={<AudienceChecker />} />
            <Route path="/profitability-sorter" element={<ProfitabilitySorter />} />
            <Route path="/publisher-hub" element={<PublisherLinkHub />} />
            <Route path="/delivery-route" element={<DeliveryRoute />} />
            <Route path="/image-balancer" element={<ImageBalancer />} />
            <Route path="/simulator" element={<AuctionSimulator />} />
          </Routes>
        </Layout>
      </Router>
    </AppProvider>
  )
}

export default App
