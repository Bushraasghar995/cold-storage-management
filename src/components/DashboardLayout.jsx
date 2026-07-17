import React, { useState } from "react";
import DashboardView from "./DashboardView";
import CustomersView from "./CustomersView";
import VarietiesView from "./VarietiesView"; 
import RoomsView from "./RoomsView"; 
import RacksView from "./RacksView"; 
import InventoryView from "./InventoryView"; 
import StockOutView from "./StockOutView"; 
import StockSearchView from "./StockSearchView"; 
import BillingView from "./BillingView"; 
import ReportsView from "./ReportsView"; 
import SettingsView from "./SettingsView"; // <-- Settings screen import kiye

const DashboardLayout = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); 
  const [isNotifOpen, setIsNotifOpen] = useState(false); 

  // States
  const [customers, setCustomers] = useState([
    { id: 'c1', name: 'Ali Khan', phone: '0300-1234567' },
    { id: 'c2', name: 'M. Bilal', phone: '0321-7654321' }
  ]);

  const [varieties, setVarieties] = useState([
    { id: 'v1', name: 'Aloo Lala' },
    { id: 'v2', name: 'Lady Rosetta' }
  ]);

  const [coldRooms, setColdRooms] = useState([
    { id: 'cr1', name: 'Cold Room A', capacity: 1000, occupiedCapacity: 450 },
    { id: 'cr2', name: 'Cold Room B', capacity: 800, occupiedCapacity: 200 }
  ]);

  const [racks, setRacks] = useState([
    { id: 'r1', name: 'Rack-01', occupiedCapacity: 50 },
    { id: 'r2', name: 'Rack-02', occupiedCapacity: 0 }
  ]);

  // Stock logs with near-expiry and expired items for live testing
  const [stockInLog, setStockInLog] = useState([
    { 
      id: 's1', 
      receiptNumber: 'REC-101', 
      customerId: 'c1', 
      varietyId: 'v1', 
      bagsCount: 100, 
      weightPerBag: 50, 
      totalWeight: 5000, 
      entryDate: '2026-07-17', 
      expiryDate: '2027-01-17', // Safe
      coldRoomId: 'cr1',
      rackId: 'r1',
      remarks: 'Fresh stock'
    },
    { 
      id: 's2', 
      receiptNumber: 'REC-102', 
      customerId: 'c2', 
      varietyId: 'v2', 
      bagsCount: 80, 
      weightPerBag: 50, 
      totalWeight: 4000, 
      entryDate: '2026-02-17', 
      expiryDate: '2026-08-10', // ~24 Days Remaining (Warning 30 Days)
      coldRoomId: 'cr2',
      rackId: 'r2',
      remarks: 'Standard stock'
    },
    { 
      id: 's3', 
      receiptNumber: 'REC-103', 
      customerId: 'c1', 
      varietyId: 'v1', 
      bagsCount: 150, 
      weightPerBag: 50, 
      totalWeight: 7500, 
      entryDate: '2026-01-10', 
      expiryDate: '2026-07-22', // ~5 Days Remaining (Warning 7 Days)
      coldRoomId: 'cr1',
      rackId: 'r1',
      remarks: 'Needs early release'
    },
    { 
      id: 's4', 
      receiptNumber: 'REC-104', 
      customerId: 'c2', 
      varietyId: 'v2', 
      bagsCount: 50, 
      weightPerBag: 50, 
      totalWeight: 2500, 
      entryDate: '2026-01-01', 
      expiryDate: '2026-07-01', // Expired Stock
      coldRoomId: 'cr2',
      rackId: 'r2',
      remarks: 'Overdue stock'
    }
  ]);

  const getVarietyName = (id) => {
    const variety = varieties.find(v => v.id === id);
    return variety ? variety.name : 'Unknown';
  };

  const getCustomerName = (id) => {
    const customer = customers.find(c => c.id === id);
    return customer ? customer.name : 'Unknown';
  };

  // --- AUTOMATIC EXPIRED & EXPIRY ALERTS GENERATOR ---
  const generateAlerts = () => {
    const alerts = [];
    const today = new Date();

    stockInLog.forEach(item => {
      const expDate = new Date(item.expiryDate);
      const diffTime = expDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const customerName = getCustomerName(item.customerId);

      if (diffDays <= 0) {
        alerts.push({
          id: `expired-${item.id}`,
          type: "danger",
          title: "Expired Stock! 🛑",
          message: `${customerName} ke ${item.bagsCount} bags Expire ho chuke hain (${item.expiryDate}).`,
          days: diffDays
        });
      } else if (diffDays <= 7) {
        alerts.push({
          id: `exp-7-${item.id}`,
          type: "critical",
          title: "Expiring in 7 Days! 🚨",
          message: `${customerName} ke ${item.bagsCount} bags sirf ${diffDays} din mein expire hone wale hain.`,
          days: diffDays
        });
      } else if (diffDays <= 15) {
        alerts.push({
          id: `exp-15-${item.id}`,
          type: "warning",
          title: "Expiring in 15 Days! ⚠️",
          message: `${customerName} ke ${item.bagsCount} bags agle ${diffDays} din mein expire ho jayenge.`,
          days: diffDays
        });
      } else if (diffDays <= 30) {
        alerts.push({
          id: `exp-30-${item.id}`,
          type: "info",
          title: "Expiring in 30 Days! 📅",
          message: `${customerName} ke ${item.bagsCount} bags ko check karein (remaining: ${diffDays} days).`,
          days: diffDays
        });
      }
    });

    return alerts;
  };

  const activeAlerts = generateAlerts();

  // Dynamic content renderer
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            customers={customers}
            stockInLog={stockInLog}
            racks={racks}
            coldRooms={coldRooms}
            getVarietyName={getVarietyName}
            getCustomerName={getCustomerName}
          />
        );
      
      case 'customers':
        return <CustomersView />;

      case 'varieties':
        return <VarietiesView />;

      case 'rooms':
        return <RoomsView />;

      case 'racks': 
        return <RacksView />;

      case 'inventory':
        return (
          <InventoryView 
            customers={customers}
            varieties={varieties}
            coldRooms={coldRooms}
            racks={racks}
            stockInLog={stockInLog}
            setStockInLog={setStockInLog}
          />
        );

      case 'stockOut':
        return <StockOutView />;

      case 'stockSearch':
        return <StockSearchView />;

      case 'billing':
        return (
          <BillingView 
            stockInLog={stockInLog}
            customers={customers}
          />
        );

      case 'reports':
        return (
          <ReportsView 
            stockInLog={stockInLog}
            customers={customers}
            varieties={varieties}
            coldRooms={coldRooms}
            racks={racks}
          />
        );

      case 'settings':
        return <SettingsView />; // Settings rendering integrated here

      default:
        return <div>Select a view from sidebar</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 relative">
      
      {/* MOBILE SIDEBAR BACKDROP */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* RESPONSIVE SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white p-6 flex flex-col justify-between 
        transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-auto
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🥔</span>
              <h1 className="font-bold text-lg tracking-wider">Cold Storage</h1>
            </div>
            <button 
              className="lg:hidden text-slate-400 hover:text-white text-xl"
              onClick={() => setIsSidebarOpen(false)}
            >
              ✕
            </button>
          </div>
          
          <nav className="space-y-1.5">
            <button 
              onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              📊 Dashboard
            </button>
            <button 
              onClick={() => { setActiveTab('customers'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'customers' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              👥 Customers
            </button>
            <button 
              onClick={() => { setActiveTab('varieties'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'varieties' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              🍟 Varieties
            </button>
            <button 
              onClick={() => { setActiveTab('rooms'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'rooms' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              ❄️ Cold Rooms
            </button>
            <button 
              onClick={() => { setActiveTab('racks'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'racks' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              📦 Racks
            </button>
            <button 
              onClick={() => { setActiveTab('inventory'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'inventory' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              📥 Stock In
            </button>
            <button 
              onClick={() => { setActiveTab('stockOut'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'stockOut' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              📤 Stock Out
            </button>
            <button 
              onClick={() => { setActiveTab('stockSearch'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'stockSearch' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              🔍 Stock Search
            </button>
            <button 
              onClick={() => { setActiveTab('billing'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'billing' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              💰 Billing System
            </button>
            <button 
              onClick={() => { setActiveTab('reports'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'reports' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              📈 Analytics Reports
            </button>
            {/* SETTINGS SIDEBAR BUTTON */}
            <button 
              onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }} 
              className={`w-full text-left py-2 px-4 rounded-xl transition ${activeTab === 'settings' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              ⚙️ Settings
            </button>
          </nav>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <button className="w-full text-left py-2 px-4 text-rose-400 hover:bg-slate-800 rounded-xl transition">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-8 overflow-x-hidden">
        <header className="flex justify-between items-center mb-6 sm:mb-8 relative z-30">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg text-xl"
            >
              ☰
            </button>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 capitalize">
              {activeTab === 'rooms' 
                ? 'Cold Rooms' 
                : activeTab === 'racks' 
                  ? 'Racks' 
                  : activeTab === 'inventory'
                    ? 'Stock In (Potato Entry)'
                    : activeTab === 'stockOut'
                      ? 'Stock Out (Potato Release)'
                      : activeTab === 'stockSearch'
                        ? 'Stock Search'
                        : activeTab === 'billing'
                          ? 'Billing & Invoices'
                          : activeTab === 'reports'
                            ? 'Analytics Reports'
                            : activeTab === 'settings'
                              ? 'System & Profile Settings'
                              : activeTab
              }
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            {/* NOTIFICATION BELL WITH BADGE */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-2.5 bg-white text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl shadow-sm border border-slate-100 transition relative"
              >
                🔔
                {activeAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white font-extrabold text-[10px] flex items-center justify-center rounded-full animate-pulse">
                    {activeAlerts.length}
                  </span>
                )}
              </button>

              {/* NOTIFICATION PANEL DROPDOWN */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 py-4 max-h-[450px] overflow-y-auto no-print">
                  <div className="px-4 pb-3 border-b border-slate-100 flex justify-between items-center">
                    <h4 className="font-black text-slate-800 text-sm">Alerts & Notifications</h4>
                    <span className="text-xs bg-indigo-50 text-indigo-600 font-extrabold px-2 py-0.5 rounded-full">
                      {activeAlerts.length} Alerts
                    </span>
                  </div>

                  <div className="divide-y divide-slate-50">
                    {activeAlerts.length > 0 ? (
                      activeAlerts.map(alert => (
                        <div 
                          key={alert.id} 
                          className={`p-4 transition duration-150 ${
                            alert.type === "danger" 
                              ? "bg-rose-50/40 hover:bg-rose-50" 
                              : alert.type === "critical"
                                ? "bg-amber-50/40 hover:bg-amber-50"
                                : alert.type === "warning"
                                  ? "bg-yellow-50/40 hover:bg-yellow-50"
                                  : "bg-indigo-50/20 hover:bg-indigo-50/40"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="text-lg">
                              {alert.type === "danger" ? "🛑" : alert.type === "critical" ? "🚨" : alert.type === "warning" ? "⚠️" : "📅"}
                            </span>
                            <div className="flex-1">
                              <h5 className="font-black text-xs text-slate-800">{alert.title}</h5>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{alert.message}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                        🎉 All stocks are healthy and safe!
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="text-xs sm:text-sm text-slate-500 font-semibold">Welcome, Admin</div>
          </div>
        </header>

        {/* Dynamic Screen Render */}
        {renderContent()}
      </main>
    </div>
  );
};

export default DashboardLayout;