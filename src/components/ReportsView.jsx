import React, { useState } from "react";

const ReportsView = ({ 
  stockInLog = [], 
  customers = [], 
  varieties = [], 
  coldRooms = [], 
  racks = [] 
}) => {
  const [selectedReport, setSelectedReport] = useState("stockIn");

  // Mock Stock Out Data for Report
  const stockOutLog = [
    { id: 'so1', receiptNumber: 'REC-101', customerName: 'Ali Khan', variety: 'Aloo Lala', bagsReleased: 40, releaseDate: '2026-07-17', billingAmount: 800 },
    { id: 'so2', receiptNumber: 'REC-101', customerName: 'Ali Khan', variety: 'Aloo Lala', bagsReleased: 10, releaseDate: '2026-07-17', billingAmount: 200 }
  ];

  // Helper to calculate total billing per receipt
  const getBillingData = () => {
    return stockInLog.map(item => {
      const customer = customers.find(c => c.id === item.customerId);
      const storageCharges = item.bagsCount * 10; // Rs. 10/bag default
      const totalAmount = storageCharges + 500; // adding labor
      return {
        receiptNumber: item.receiptNumber,
        customerName: customer ? customer.name : "Unknown",
        bags: item.bagsCount,
        storageCharges,
        laborCharges: 500,
        totalAmount,
        status: "Paid"
      };
    });
  };

  // Export to Excel (Mock implementation using CSV format which Excel opens natively)
  const exportToExcel = (reportType, headers, rows) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += headers.join(",") + "\n";
    
    rows.forEach(row => {
      csvContent += row.join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${reportType}_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to PDF (Using browser print engine with formatted view)
  const exportToPDF = () => {
    window.print();
  };

  // Render Table content dynamically based on chosen tab
  const renderReportTable = () => {
    switch (selectedReport) {
      case "stockIn":
        const stockInHeaders = ["Receipt #", "Customer", "Variety", "Bags", "Weight (Kg)", "Entry Date", "Rack Location"];
        const stockInRows = stockInLog.map(item => {
          const cust = customers.find(c => c.id === item.customerId)?.name || "Unknown";
          const varName = varieties.find(v => v.id === item.varietyId)?.name || "Unknown";
          const roomName = coldRooms.find(r => r.id === item.coldRoomId)?.name || "Unknown";
          const rackName = racks.find(rk => rk.id === item.rackId)?.name || "Unknown";
          return [item.receiptNumber, cust, varName, item.bagsCount, item.totalWeight, item.entryDate, `${roomName} - ${rackName}`];
        });

        return (
          <ReportTable 
            title="📥 Daily Stock In Report" 
            headers={stockInHeaders} 
            rows={stockInRows} 
            onExportExcel={() => exportToExcel("Stock_In", stockInHeaders, stockInRows)}
            onExportPDF={exportToPDF}
          />
        );

      case "stockOut":
        const stockOutHeaders = ["Receipt #", "Customer", "Variety", "Bags Released", "Release Date", "Charges Collected"];
        const stockOutRows = stockOutLog.map(item => [
          item.receiptNumber, item.customerName, item.variety, item.bagsReleased, item.releaseDate, `Rs. ${item.billingAmount}`
        ]);

        return (
          <ReportTable 
            title="📤 Daily Stock Out Report" 
            headers={stockOutHeaders} 
            rows={stockOutRows} 
            onExportExcel={() => exportToExcel("Stock_Out", stockOutHeaders, stockOutRows)}
            onExportPDF={exportToPDF}
          />
        );

      case "customer":
        const custHeaders = ["Customer Name", "Phone No.", "Total Active Deposits"];
        const custRows = customers.map(c => {
          const activeDeposits = stockInLog.filter(item => item.customerId === c.id).reduce((sum, item) => sum + item.bagsCount, 0);
          return [c.name, c.phone, `${activeDeposits} Bags`];
        });

        return (
          <ReportTable 
            title="👥 Customer Ledger & Activity Report" 
            headers={custHeaders} 
            rows={custRows} 
            onExportExcel={() => exportToExcel("Customer", custHeaders, custRows)}
            onExportPDF={exportToPDF}
          />
        );

      case "variety":
        const varHeaders = ["Potato Variety", "Total Stock Stored (Bags)", "Total Weight (Kg)"];
        const varRows = varieties.map(v => {
          const matchingLogs = stockInLog.filter(item => item.varietyId === v.id);
          const totalBags = matchingLogs.reduce((sum, item) => sum + item.bagsCount, 0);
          const totalWeight = matchingLogs.reduce((sum, item) => sum + item.totalWeight, 0);
          return [v.name, `${totalBags} Bags`, `${totalWeight} Kg`];
        });

        return (
          <ReportTable 
            title="🍟 Potato Variety Stock Report" 
            headers={varHeaders} 
            rows={varRows} 
            onExportExcel={() => exportToExcel("Variety", varHeaders, varRows)}
            onExportPDF={exportToPDF}
          />
        );

      case "coldRoom":
        const roomHeaders = ["Cold Room", "Total Capacity", "Occupied Capacity", "Available Space"];
        const roomRows = coldRooms.map(r => [
          r.name, `${r.capacity} Bags`, `${r.occupiedCapacity} Bags`, `${r.capacity - r.occupiedCapacity} Bags`
        ]);

        return (
          <ReportTable 
            title="❄️ Cold Room Allocation Report" 
            headers={roomHeaders} 
            rows={roomRows} 
            onExportExcel={() => exportToExcel("Cold_Room", roomHeaders, roomRows)}
            onExportPDF={exportToPDF}
          />
        );

      case "rack":
        const rackHeaders = ["Rack Name", "Occupied Bags"];
        const rackRows = racks.map(rk => [rk.name, `${rk.occupiedCapacity} Bags`]);

        return (
          <ReportTable 
            title="📦 Rack Utilization Report" 
            headers={rackHeaders} 
            rows={rackRows} 
            onExportExcel={() => exportToExcel("Rack", rackHeaders, rackRows)}
            onExportPDF={exportToPDF}
          />
        );

      case "billing":
        const billHeaders = ["Receipt #", "Customer", "Bags Stored", "Storage Charges", "Labor Charges", "Grand Total", "Status"];
        const billRows = getBillingData().map(b => [
          b.receiptNumber, b.customerName, `${b.bags} Bags`, `Rs. ${b.storageCharges}`, `Rs. ${b.laborCharges}`, `Rs. ${b.totalAmount}`, b.status
        ]);

        return (
          <ReportTable 
            title="💰 Billing & Payments Report" 
            headers={billHeaders} 
            rows={billRows} 
            onExportExcel={() => exportToExcel("Billing", billHeaders, billRows)}
            onExportPDF={exportToPDF}
          />
        );

      case "expiry":
        const expHeaders = ["Receipt #", "Customer", "Bags", "Expiry Date", "Days Remaining", "Status"];
        const expRows = stockInLog.map(item => {
          const cust = customers.find(c => c.id === item.customerId)?.name || "Unknown";
          const daysLeft = Math.ceil((new Date(item.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
          const status = daysLeft < 30 ? "⚠️ Expiring Soon" : "✅ Safe";
          return [item.receiptNumber, cust, `${item.bagsCount} Bags`, item.expiryDate, `${daysLeft} Days`, status];
        });

        return (
          <ReportTable 
            title="⏰ Stock Expiry Alert Report" 
            headers={expHeaders} 
            rows={expRows} 
            onExportExcel={() => exportToExcel("Expiry", expHeaders, expRows)}
            onExportPDF={exportToPDF}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* SELECTION BAR (No Print) */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 no-print">
        <h3 className="text-lg font-black text-slate-800 mb-4">📈 Central Analytics & Report Hub</h3>
        
        <div className="flex flex-wrap gap-2">
          {[
            { id: "stockIn", label: "📥 Stock In" },
            { id: "stockOut", label: "📤 Stock Out" },
            { id: "customer", label: "👥 Customers" },
            { id: "variety", label: "🍟 Potato Varieties" },
            { id: "coldRoom", label: "❄️ Cold Rooms" },
            { id: "rack", label: "📦 Racks" },
            { id: "billing", label: "💰 Billing" },
            { id: "expiry", label: "⏰ Expiry Tracker" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedReport(tab.id)}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition duration-200 ${
                selectedReport === tab.id 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" 
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* RENDER SELECTED REPORT */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 print:border-0 print:shadow-none print:p-0">
        {renderReportTable()}
      </div>

      {/* Dynamic print helpers to optimize landscape tables */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

    </div>
  );
};

// Internal reusable Table component for Report Formatting
const ReportTable = ({ title, headers, rows, onExportExcel, onExportPDF }) => {
  return (
    <div className="print-area space-y-6">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-xl font-black text-slate-800">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">Report Date: {new Date().toISOString().split('T')[0]}</p>
        </div>
        
        {/* Export Buttons (No Print) */}
        <div className="flex gap-2 mt-4 sm:mt-0 no-print">
          <button
            onClick={onExportExcel}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
          >
            📊 Excel (.CSV)
          </button>
          <button
            onClick={onExportPDF}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
          >
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Table Data list */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
              {headers.map((h, i) => (
                <th key={i} className="py-3 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
            {rows.length > 0 ? (
              rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50 transition">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-3 px-2 font-semibold text-slate-800">{cell}</td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={headers.length} className="text-center py-8 text-slate-400">
                  ❌ No records found for this report period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Print Footer */}
      <div className="hidden print:block border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
        <p>Cold Storage Management Software System. Generated on {new Date().toLocaleDateString()}</p>
      </div>

    </div>
  );
};

export default ReportsView;