export const mockSlots = [
  { id: "slot_001", site: "TechCrunch.in", size: "728x90", status: "available", cpm: 2.40 },
  { id: "slot_002", site: "NewsPortal.in", size: "300x250", status: "occupied", cpm: 1.80 },
  { id: "slot_003", site: "CricBuzz.com", size: "970x250", status: "available", cpm: 3.20 },
  { id: "slot_004", site: "Flipkart.com", size: "160x600", status: "available", cpm: 4.10 },
  { id: "slot_005", site: "NDTV.com", size: "300x600", status: "occupied", cpm: 2.90 },
  { id: "slot_006", site: "Zomato.com", size: "320x50", status: "available", cpm: 1.50 },
];

export const mockCampaigns = [
  { id: 1, name: "SummerSale", impressions: 120000, revenue: 480, status: "active" },
  { id: 2, name: "AppDownload", impressions: 85000, revenue: 595, status: "active" },
  { id: 3, name: "BrandAware", impressions: 200000, revenue: 300, status: "paused" },
  { id: 4, name: "RetargetCart", impressions: 45000, revenue: 360, status: "active" },
  { id: 5, name: "NewUserAcq", impressions: 95000, revenue: 190, status: "active" },
  { id: 6, name: "FestiveSale", impressions: 310000, revenue: 930, status: "active" },
];

export const mockPublishers = [
  { name: "TechBlog.com", url: "https://techblog.com", country: "India", traffic: "2.4M/mo" },
  { name: "NewsToday.in", url: "https://newstoday.in", country: "India", traffic: "8.1M/mo" },
  { name: "GameZone.io", url: "https://gamezone.io", country: "Global", traffic: "5.6M/mo" },
  { name: "HealthHub.org", url: "https://healthhub.org", country: "India", traffic: "1.2M/mo" },
];

export const cdnGraph = {
  "AdServer":       [["CDN-Mumbai", 5], ["CDN-Delhi", 8]],
  "CDN-Mumbai":     [["AdServer", 5], ["CDN-Chennai", 3], ["UserBrowser", 12]],
  "CDN-Delhi":      [["AdServer", 8], ["CDN-Hyderabad", 4]],
  "CDN-Chennai":    [["CDN-Mumbai", 3], ["UserBrowser", 9]],
  "CDN-Hyderabad":  [["CDN-Delhi", 4], ["UserBrowser", 6]],
  "UserBrowser":    [["CDN-Mumbai", 12], ["CDN-Chennai", 9], ["CDN-Hyderabad", 6]],
};
