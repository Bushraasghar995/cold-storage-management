import React, { useState, useEffect } from "react";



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



import SettingsView from "./SettingsView";



import ProfileView from "./ProfileView";











const DashboardLayout = () => {



  const [activeTab, setActiveTab] = useState('dashboard');



  const [isSidebarOpen, setIsSidebarOpen] = useState(false);



  const [isNotifOpen, setIsNotifOpen] = useState(false);



  const [adminProfile, setAdminProfile] = useState(() => {
    const saved = localStorage.getItem("adminProfile");
    return saved ? JSON.parse(saved) : {
      name: "Admin",
      email: "admin@coldstorage.com",
      phone: "0300-1234567"
    };
  });



  useEffect(() => {
    localStorage.setItem("adminProfile", JSON.stringify(adminProfile));
  }, [adminProfile]);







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







  // Stock logs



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



      expiryDate: '2027-01-17',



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



      expiryDate: '2026-08-10',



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



      expiryDate: '2026-07-22',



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



      expiryDate: '2026-07-01',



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



          title: "Expired Stock!",



          message: `${customerName} ke ${item.bagsCount} bags Expire ho chuke hain (${item.expiryDate}).`,



          days: diffDays



        });



      } else if (diffDays <= 7) {



        alerts.push({



          id: `exp-7-${item.id}`,



          type: "critical",



          title: "Expiring in 7 Days!",



          message: `${customerName} ke ${item.bagsCount} bags sirf ${diffDays} din mein expire hone wale hain.`,



          days: diffDays



        });



      } else if (diffDays <= 15) {



        alerts.push({



          id: `exp-15-${item.id}`,



          type: "warning",



          title: "Expiring in 15 Days!",



          message: `${customerName} ke ${item.bagsCount} bags agle ${diffDays} din mein expire ho jayenge.`,



          days: diffDays



        });



      } else if (diffDays <= 30) {



        alerts.push({



          id: `exp-30-${item.id}`,



          type: "info",



          title: "Expiring in 30 Days!",



          message: `${customerName} ke ${item.bagsCount} bags ko check karein (remaining: ${diffDays} days).`,



          days: diffDays



        });



      }});







    return alerts;



  };







  const activeAlerts = generateAlerts();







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



      case 'customers': return <CustomersView customers={customers} />;



      case 'varieties': return <VarietiesView />;



      case 'rooms': return <RoomsView />;



      case 'racks': return <RacksView />;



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



      case 'stockOut': return <StockOutView />;



      case 'stockSearch': return <StockSearchView />;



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



      case 'settings': return <SettingsView />;



      case 'profile':
        return (
          <ProfileView
            adminProfile={adminProfile}
            setAdminProfile={setAdminProfile}
            setActiveTab={setActiveTab}
          />
        );



      default: return <div>Select a view from sidebar</div>;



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







      {/* RESPONSIVE SIDEBAR WITH SVG ICONS */}



      <aside className={`



        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white p-6 flex flex-col justify-between



        transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-auto



        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}



      `}>



        <div>



          <div className="flex items-center justify-between mb-8">



            <div className="flex items-center gap-2.5">



              <svg className="w-7 h-7 text-indigo-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />



              </svg>



              <h1 className="font-black text-base tracking-wider uppercase bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Cold Storage</h1>



            </div>



            <button



              className="lg:hidden text-slate-400 hover:text-white transition"



              onClick={() => setIsSidebarOpen(false)}



            >



              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />



              </svg>



            </button>



          </div>



         



          <nav className="space-y-1">



            {/* Dashboard */}



            <button



              onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            > <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />



              </svg>



              Dashboard



            </button>







            {/* Customers */}



            <button



              onClick={() => { setActiveTab('customers'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'customers' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />



              </svg>



              Customers



            </button>







            {/* Varieties */}



            <button



              onClick={() => { setActiveTab('varieties'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'varieties' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />



              </svg>



              Varieties



            </button>







            {/* Cold Rooms */}



            <button



              onClick={() => { setActiveTab('rooms'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'rooms' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />



              </svg>



              Cold Rooms



            </button>







            {/* Racks */}



            <button



              onClick={() => { setActiveTab('racks'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'racks' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />



              </svg>



              Racks



            </button>







            {/* Stock In */}



            <button



              onClick={() => { setActiveTab('inventory'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'inventory' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />



              </svg>



              Stock In



            </button>







            {/* Stock Out */}

<button



              onClick={() => { setActiveTab('stockOut'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'stockOut' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />



              </svg>



              Stock Out



            </button>







            {/* Stock Search */}



            <button



              onClick={() => { setActiveTab('stockSearch'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'stockSearch' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />



              </svg>



              Stock Search



            </button>







            {/* Billing System */}



            <button



              onClick={() => { setActiveTab('billing'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'billing' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />



              </svg>



              Billing System



            </button>







            {/* Analytics Reports */}



            <button



              onClick={() => { setActiveTab('reports'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'reports' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />



              </svg>



              Analytics Reports



            </button>







            {/* Settings */}



            <button



              onClick={() => { setActiveTab('settings'); setIsSidebarOpen(false); }}



              className={`w-full flex items-center gap-3 py-2.5 px-4 rounded-xl transition font-medium text-sm ${activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'}`}



            >



              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />



                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />



              </svg>



              Settings



            </button>



          </nav>



        </div>







        <div className="border-t border-slate-800 pt-4">



          <button className="w-full flex items-center gap-3 py-2.5 px-4 text-rose-400 hover:bg-slate-800 rounded-xl transition font-medium text-sm">



            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />



            </svg>



            Logout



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



              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />



              </svg>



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



                              : activeTab === 'profile'



                                ? 'Admin Profile'



                                : activeTab



              }



            </h2>



          </div>



         



          {/* CONDITIONS APPLIED: Detaile header updates conditionally based on activeTab */}



          {activeTab === 'dashboard' ? (



            <div className="flex items-center gap-4 transition-all duration-300">



              {/* NOTIFICATION BELL */}



              <div className="relative">



                <button



                  onClick={() => setIsNotifOpen(!isNotifOpen)}



                  className="p-2.5 bg-white text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl shadow-sm border border-slate-100 transition relative flex items-center justify-center"



                >



                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">



                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />



                  </svg>



                  {activeAlerts.length > 0 && (



                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white font-extrabold text-[10px] flex items-center justify-center rounded-full animate-pulse">



                      {activeAlerts.length}



                    </span>



                  )}



                </button>







                {/* RESPONSIVE NOTIFICATION PANEL DROPDOWN */}



                {isNotifOpen && (



                  <div className="fixed sm:absolute right-4 sm:right-0 left-4 sm:left-auto mt-3 w-auto sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 py-4 max-h-[420px] overflow-y-auto no-print z-50">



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



                            <div className="flex items-start gap-3">



                              <div className="mt-0.5">



                                {alert.type === "danger" && (



                                  <div className="p-1.5 bg-rose-100 text-rose-600 rounded-lg">



                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>



                                  </div>



                                )}



                                {alert.type === "critical" && (



                                  <div className="p-1.5 bg-amber-100 text-amber-600 rounded-lg">



                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>



                                  </div>



                                )}



                                {alert.type === "warning" && (



                                  <div className="p-1.5 bg-yellow-100 text-yellow-600 rounded-lg">



                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>



                                  </div>



                                )}



                                {alert.type === "info" && (



                                  <div className="p-1.5 bg-indigo-100 text-indigo-600 rounded-lg">



                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>



                                  </div>



                                )}



                              </div>



                              <div className="flex-1">



                                <h5 className="font-black text-xs text-slate-800">{alert.title}</h5>



                                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{alert.message}</p>



                              </div>



                            </div>



                          </div>



                        ))



                      ) : (



                        <div className="text-center py-8 text-slate-400 text-xs font-semibold">



                          All stocks are healthy and safe!



                        </div>



                      )}



                    </div>



                  </div>



                )}



              </div>







              <button
                onClick={() => setActiveTab('profile')}
                className="flex items-center gap-2 p-1.5 bg-white hover:bg-slate-100 rounded-xl shadow-sm border border-slate-100 transition text-left cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black text-sm group-hover:scale-105 transition-transform duration-200">
                  {adminProfile.name ? adminProfile.name.charAt(0).toUpperCase() : 'A'}
                </div>
                <span className="hidden sm:inline text-xs sm:text-sm text-slate-600 font-bold pr-2 group-hover:text-indigo-600 transition-colors duration-200">
                  Welcome, {adminProfile.name || 'Admin'}
                </span>
              </button>



            </div>



          ) : (



            // Jab activeTab dashboard nahi hoga tou empty div render hogi



            <div className="w-1"></div>



          )}



        </header>







        {/* Dynamic Screen Render */}



        {renderContent()}



      </main>



    </div>



  );



};







export default DashboardLayout;