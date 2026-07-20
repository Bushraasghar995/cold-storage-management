import React, { useEffect, useState } from "react";



const DashboardView = ({

  customers = [],

  stockInLog = [],

  racks = [],

  coldRooms = [],

  getVarietyName = () => "Default",

  getCustomerName = () => "Unknown"

}) => {

  const [animate, setAnimate] = useState(false);

  const [activeModal, setActiveModal] = useState(null); // Tracks which card is clicked



  useEffect(() => {

    const timer = setTimeout(() => setAnimate(true), 100);

    return () => clearTimeout(timer);

  }, []);



  // --- STATS CALCULATIONS ---

  const totalCustomers = customers.length;

  const totalPotatoBags = stockInLog.reduce((acc, item) => acc + item.bagsCount, 0);

  const totalWeight = stockInLog.reduce((acc, item) => acc + item.totalWeight, 0);

  const totalColdRooms = coldRooms.length;

  const totalRacks = racks.length;

 

  const occupiedRacksCount = racks.filter(r => r.occupiedCapacity > 0).length;

  const availableRacksCount = Math.max(0, totalRacks - occupiedRacksCount);



  const todayStr = new Date().toISOString().split('T')[0];

  const todaysStockIn = stockInLog

    .filter(item => item.entryDate === todayStr)

    .reduce((acc, item) => acc + item.bagsCount, 0);

  const todaysStockOut = 0;



  const dashboardAlerts = stockInLog.reduce((alerts, item) => {

    const today = new Date();

    const expDate = new Date(item.expiryDate);

    const diffTime = expDate - today;

    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const customerName = getCustomerName(item.customerId);



    if (diffDays <= 0) {

      alerts.push({

        id: `expired-${item.id}`,

        title: "Expired Stock",

        message: `${customerName} - ${item.bagsCount} bags (${item.expiryDate})`,

        bg: "bg-rose-50/70",

        border: "border-rose-100",

        textTitle: "text-rose-700",

        iconPath: "M12 9v2.25m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"

      });

    } else if (diffDays <= 7) {

      alerts.push({

        id: `exp-7-${item.id}`,

        title: `Expiring in ${diffDays} Days`,

        message: `${customerName} - ${item.bagsCount} bags`,

        bg: "bg-amber-50/70",

        border: "border-amber-100",

        textTitle: "text-amber-700",

        iconPath: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"

      });

    }

    return alerts;

  }, []);



  return (

    <div className="space-y-6 w-full text-slate-700 font-sans relative">

     

      {/* 1. PRIMARY METRIC CARDS ROW */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

       

        {/* Total Customers */}

        <div

          onClick={() => setActiveModal({ title: "Total Customers Details", content: `You have ${totalCustomers} active clients currently registered in the system.` })}

          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"

        >

          <div>

            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">Total Customers</span>

            <span className="text-2xl font-bold text-slate-800 block mt-1">{totalCustomers}</span>

          </div>

          <div className="p-3 bg-slate-50 text-indigo-500 rounded-xl border border-slate-100">

            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">

              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A4.617 4.617 0 0110.5 20c-2.032 0-3.855-.811-5.18-2.12a4.125 4.125 0 017.533-2.493c.501.91.786 1.957.786 3.07v.003m4.5-12.75a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm1.92 10.125a3.375 3.375 0 11-5.996-3.135 3.375 3.375 0 015.996 3.135z" />

            </svg>

          </div>

        </div>



        {/* Total Potato Bags */}

        <div

          onClick={() => setActiveModal({ title: "Total Potato Bags Details", content: `Currently storing ${totalPotatoBags} potato bags across all active batches.` })}

          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"

        >

          <div>

            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">Total Potato Bags</span>

            <span className="text-2xl font-bold text-indigo-600 block mt-1">{totalPotatoBags} <span className="text-sm font-medium text-slate-400">Bags</span></span>

          </div>

          <div className="p-3 bg-slate-50 text-emerald-500 rounded-xl border border-slate-100">

            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">

              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />

            </svg>

          </div>

        </div>



        {/* Total Weight */}

        <div

          onClick={() => setActiveModal({ title: "Total Weight Analysis", content: `Cumulative weight inside cold storage is ${totalWeight.toLocaleString()} kg.` })}

          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"

        >

          <div>

            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">Total Weight</span>

            <span className="text-2xl font-bold text-slate-800 block mt-1">{totalWeight.toLocaleString()} <span className="text-sm font-medium text-slate-400">kg</span></span>

          </div>

          <div className="p-3 bg-slate-50 text-amber-500 rounded-xl border border-slate-100">

            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">

              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m0-18L6.75 8.25M12 3l5.25 5.25M19.5 12l-7.5 7.5L4.5 12" />

            </svg>

          </div>

        </div>



        {/* Cold Rooms Info */}

        <div

          onClick={() => setActiveModal({ title: "Cold Rooms Matrix", content: `You have ${totalColdRooms} operational cold units assigned and tracked.` })}

          className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"

        >

          <div>

            <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">Cold Rooms Info</span>

            <span className="text-2xl font-bold text-cyan-600 block mt-1">{totalColdRooms} <span className="text-sm font-medium text-slate-400">Rooms</span></span>

          </div>

          <div className="p-3 bg-slate-50 text-cyan-500 rounded-xl border border-slate-100">

            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">

              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 7h.007v.008h-.007V7zm0 2.25h.007v.008h-.007V9.25zM12.75 11.5h.007v.008h-.007v-.008zm-3.375 0h.007v.008h-.007v-.008zm0-2.25h.007v.008h-.007V9.25zM9.375 7h.007v.008h-.007V7zm11.249 14H3.375M21 21V3.375c0-.621-.504-1.125-1.125-1.125H5.625c-.621 0-1.125.504-1.125 1.125V21" />

            </svg>

          </div>

        </div>



      </div>



      {/* 2. SECONDARY DATA METRICS ROW */}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">

        {[

          { label: "Total Racks", val: totalRacks },

          { label: "Occupied Racks", val: occupiedRacksCount, cls: "text-amber-500" },

          { label: "Available Racks", val: availableRacksCount, cls: "text-emerald-500" },

          { label: "Today's Stock In", val: `${todaysStockIn} Bags`, cls: "text-indigo-500" },

          { label: "Today's Stock Out", val: `${todaysStockOut} Bags`, cls: "text-rose-500" }

        ].map((item, idx) => (

          <div

            key={idx}

            onClick={() => setActiveModal({ title: item.label, content: `Current metrics show a live value of ${item.val} for ${item.label}.` })}

            className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-center cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"

          >

            <span className={`text-[10px] font-semibold uppercase tracking-wide ${item.cls || "text-slate-400"}`}>{item.label}</span>

            <span className="text-xl font-bold text-slate-800 mt-1">{item.val}</span>

          </div>

        ))}

      </div>



      {/* 3. CHARTS & ALERTS SECTION */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

       

        {/* CHARTS CONTAINER */}

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2 flex flex-col">

          <div className="flex justify-between items-center mb-6">

            <h4 className="font-semibold text-slate-800 text-sm">Charts & Analytics</h4>

            <span className="text-[10px] font-medium bg-slate-50 text-slate-400 border border-slate-100 px-3 py-1 rounded-full">Capacity Distribution</span>

          </div>



          {/* COMPACT VERTICAL GRAPHS WITH UPWARD SLIDE ANIMATION */}

          <div className="flex justify-center items-end flex-1 pb-4 pt-2 overflow-hidden">

            <div className="flex justify-center items-end space-x-12 sm:space-x-20 w-full max-w-md">

              {coldRooms.map((room, index) => {

                const percentage = Math.min(100, Math.round((room.occupiedCapacity / room.capacity) * 100));

                const barColorClass = index === 0 ? "bg-indigo-500" : "bg-emerald-400";

               

                return (

                  <div key={room.id} className="flex flex-col items-center group w-20 space-y-3">

                    <span className="text-[11px] font-medium text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200">

                      {room.occupiedCapacity}/{room.capacity}

                    </span>

                   

                    {/* The Track */}

                    <div className="w-9 bg-slate-50 h-36 rounded-full overflow-hidden flex items-end border border-slate-100 shadow-inner">

                      {/* Pop Up dynamic calculation from bottom to top */}

                      <div

                        className={`${barColorClass} w-full rounded-full transition-all duration-1000 ease-out transform`}

                        style={{

                          height: `${percentage}%`,

                          transform: animate ? 'translateY(0)' : 'translateY(100%)',

                          opacity: animate ? 1 : 0

                        }}

                      />

                    </div>

                   

                    <div className="text-center">

                      <p className="text-xs font-semibold text-slate-700">{room.name}</p>

                      <p className="text-[10px] font-medium text-slate-400 mt-0.5">{percentage}% Full</p>

                    </div>

                  </div>

                );

              })}

            </div>

          </div>

        </div>



        {/* Expiry Tracking Right Block */}

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[300px]">

          <h4 className="font-semibold text-slate-800 text-sm mb-4">Upcoming Expiry Alerts</h4>

          <div className="space-y-3 overflow-y-auto pr-1">

            {dashboardAlerts.length > 0 ? (

              dashboardAlerts.map(alert => (

                <div key={alert.id} className={`p-3 rounded-xl border flex items-start gap-3 transition-transform hover:translate-x-0.5 ${alert.bg} ${alert.border}`}>

                  <svg className={`w-4 h-4 mt-0.5 shrink-0 ${alert.textTitle}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">

                    <path strokeLinecap="round" strokeLinejoin="round" d={alert.iconPath} />

                  </svg>

                  <div>

                    <span className={`text-xs font-semibold block ${alert.textTitle}`}>{alert.title}</span>

                    <span className={`text-[11px] font-medium block mt-0.5 text-slate-600`}>{alert.message}</span>

                  </div>

                </div>

              ))

            ) : (

              <div className="text-center py-12 text-slate-400 text-xs font-medium">

                No alerts active at the moment.

              </div>

            )}

          </div>

        </div>



      </div>



      {/* 4. DETAILS ROW */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

       

        {/* Recent Activities Log */}

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2">

          <h4 className="font-semibold text-slate-800 text-sm mb-4">Recent Activities</h4>

          <div className="overflow-x-auto">

            <table className="w-full text-left border-collapse">

              <thead>

                <tr className="border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400 tracking-wider">

                  <th className="pb-2.5 px-2">Receipt No</th>

                  <th className="pb-2.5 px-2">Customer</th>

                  <th className="pb-2.5 px-2">Variety</th>

                  <th className="pb-2.5 px-2">Quantity</th>

                  <th className="pb-2.5 px-2">Date</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-50 text-xs font-medium text-slate-600">

                {stockInLog.slice(-3).reverse().map((log) => (

                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">

                    <td className="py-3 px-2 font-mono text-indigo-500">{log.receiptNumber}</td>

                    <td className="py-3 px-2 text-slate-700 font-semibold">{getCustomerName(log.customerId)}</td>

                    <td className="py-3 px-2">{getVarietyName(log.varietyId)}</td>

                    <td className="py-3 px-2">{log.bagsCount} Bags</td>

                    <td className="py-3 px-2 text-slate-400">{log.entryDate}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>



        {/* Customer Management Overview Box */}

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">

          <div>

            <h4 className="font-semibold text-slate-800 text-sm mb-2">Customer Management</h4>

            <p className="text-xs text-slate-400 font-medium leading-relaxed mb-4">

              Quick overview of client directories, accounts, and active profiles.

            </p>

            <div className="divide-y divide-slate-50">

              {customers.slice(0, 2).map((cust) => (

                <div key={cust.id} className="py-2.5 flex justify-between items-center text-xs">

                  <span className="font-semibold text-slate-700">{cust.name}</span>

                  <span className="text-[10px] font-medium px-2 py-0.5 bg-slate-50 border border-slate-100 text-slate-500 rounded-md">Active</span>

                </div>

              ))}

            </div>

          </div>

        </div>



      </div>



      {/* --- SMOOTH INTERACTIVE MODAL OVERLAY --- */}

      {activeModal && (

        <div

          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300"

          onClick={() => setActiveModal(null)}

        >

          <div

            className="bg-white rounded-2xl p-6 max-w-sm w-full border border-slate-100 shadow-xl transform transition-all scale-100 animate-in fade-in zoom-in-95 duration-200"

            onClick={(e) => e.stopPropagation()} // Prevent close on modal body click

          >

            <div className="flex justify-between items-start mb-4">

              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">{activeModal.title}</h3>

              <button

                onClick={() => setActiveModal(null)}

                className="text-slate-400 hover:text-slate-600 transition p-1 rounded-lg hover:bg-slate-50"

              >

                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">

                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />

                </svg>

              </button>

            </div>

            <p className="text-xs text-slate-600 font-medium leading-relaxed">

              {activeModal.content}

            </p>

            <div className="mt-5 flex justify-end">

              <button

                onClick={() => setActiveModal(null)}

                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition"

              >

                Close View

              </button>

            </div>

          </div>

        </div>

      )}



    </div>

  );

};



export default DashboardView;