import React, { useState } from "react";
import { 
  RiInboxArchiveLine, 
  RiInboxUnarchiveLine, 
  RiUserLine, 
  RiPlantLine, 
  RiFridgeLine, 
  RiLayoutGridLine, 
  RiMoneyDollarCircleLine, 
  RiAlarmWarningLine,
  RiBarChartBoxLine
} from 'react-icons/ri';
import { LuFileSpreadsheet, LuFileText } from 'react-icons/lu';
const ReportsView = ({ 
  stockInLog = [], 
  customers = [], 
  varieties = [], 
  coldRooms = [], 
  racks = [] 
}) => {
  const [selectedReport, setSelectedReport] = useState("stockIn");

  const stockOutLog = [
    { id: 'so1', receiptNumber: 'REC-101', customerName: 'Ali Khan', variety: 'Aloo Lala', bagsReleased: 40, releaseDate: '2026-07-17', billingAmount: 800 },
    { id: 'so2', receiptNumber: 'REC-101', customerName: 'Ali Khan', variety: 'Aloo Lala', bagsReleased: 10, releaseDate: '2026-07-17', billingAmount: 200 }
  ];

  const getBillingData = () => {
    return stockInLog.map(item => {
      const customer = customers.find(c => c.id === item.customerId);
      const storageCharges = item.bagsCount * 10;
      const totalAmount = storageCharges + 500;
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

  const exportToExcel = (reportType, headers, rows) => {
    let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${reportType}_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => window.print();

  const renderReportTable = () => {
    switch (selectedReport) {
      case "stockIn":
        const sIHeaders = ["Receipt #", "Customer", "Variety", "Bags", "Weight (Kg)", "Entry Date", "Rack"];
        const sIRows = stockInLog.map(item => [item.receiptNumber, customers.find(c => c.id === item.customerId)?.name || "Unknown", varieties.find(v => v.id === item.varietyId)?.name || "Unknown", item.bagsCount, item.totalWeight, item.entryDate, racks.find(rk => rk.id === item.rackId)?.name || "Unknown"]);
        return <ReportTable title={<span><RiInboxArchiveLine className="inline mr-2 text-indigo-600"/>Daily Stock In Report</span>} headers={sIHeaders} rows={sIRows} onExportExcel={() => exportToExcel("Stock_In", sIHeaders, sIRows)} onExportPDF={exportToPDF} />;

      case "stockOut":
        const sOHeaders = ["Receipt #", "Customer", "Variety", "Bags Released", "Release Date", "Charges"];
        const sORows = stockOutLog.map(item => [item.receiptNumber, item.customerName, item.variety, item.bagsReleased, item.releaseDate, `Rs. ${item.billingAmount}`]);
        return <ReportTable title={<span><RiInboxUnarchiveLine className="inline mr-2 text-emerald-600"/>Daily Stock Out Report</span>} headers={sOHeaders} rows={sORows} onExportExcel={() => exportToExcel("Stock_Out", sOHeaders, sORows)} onExportPDF={exportToPDF} />;

      case "customer":
        const cHeaders = ["Customer Name", "Phone No.", "Total Active Deposits"];
        const cRows = customers.map(c => [c.name, c.phone, `${stockInLog.filter(i => i.customerId === c.id).reduce((s, i) => s + i.bagsCount, 0)} Bags`]);
        return <ReportTable title={<span><RiUserLine className="inline mr-2 text-blue-600"/>Customer Ledger Report</span>} headers={cHeaders} rows={cRows} onExportExcel={() => exportToExcel("Customer", cHeaders, cRows)} onExportPDF={exportToPDF} />;

      case "variety":
        const vHeaders = ["Potato Variety", "Total Stored (Bags)", "Total Weight (Kg)"];
        const vRows = varieties.map(v => { const m = stockInLog.filter(i => i.varietyId === v.id); return [v.name, `${m.reduce((s, i) => s + i.bagsCount, 0)} Bags`, `${m.reduce((s, i) => s + i.totalWeight, 0)} Kg`]; });
        return <ReportTable title={<span><RiPlantLine className="inline mr-2 text-amber-600"/>Potato Variety Report</span>} headers={vHeaders} rows={vRows} onExportExcel={() => exportToExcel("Variety", vHeaders, vRows)} onExportPDF={exportToPDF} />;

      case "coldRoom":
        const rHeaders = ["Cold Room", "Capacity", "Occupied", "Available"];
        const rRows = coldRooms.map(r => [r.name, `${r.capacity} Bags`, `${r.occupiedCapacity} Bags`, `${r.capacity - r.occupiedCapacity} Bags`]);
        return <ReportTable title={<span><RiFridgeLine className="inline mr-2 text-sky-600"/>Cold Room Allocation</span>} headers={rHeaders} rows={rRows} onExportExcel={() => exportToExcel("Cold_Room", rHeaders, rRows)} onExportPDF={exportToPDF} />;

      case "rack":
        const rkHeaders = ["Rack Name", "Occupied Bags"];
        const rkRows = racks.map(rk => [rk.name, `${rk.occupiedCapacity} Bags`]);
        return <ReportTable title={<span><RiLayoutGridLine className="inline mr-2 text-slate-600"/>Rack Utilization Report</span>} headers={rkHeaders} rows={rkRows} onExportExcel={() => exportToExcel("Rack", rkHeaders, rkRows)} onExportPDF={exportToPDF} />;

      case "billing":
        const bHeaders = ["Receipt #", "Customer", "Bags", "Storage", "Labor", "Total", "Status"];
        const bRows = getBillingData().map(b => [b.receiptNumber, b.customerName, `${b.bags} Bags`, `Rs. ${b.storageCharges}`, `Rs. ${b.laborCharges}`, `Rs. ${b.totalAmount}`, b.status]);
        return <ReportTable title={<span><RiMoneyDollarCircleLine className="inline mr-2 text-emerald-600"/>Billing & Payments Report</span>} headers={bHeaders} rows={bRows} onExportExcel={() => exportToExcel("Billing", bHeaders, bRows)} onExportPDF={exportToPDF} />;

      case "expiry":
        const eHeaders = ["Receipt #", "Customer", "Bags", "Expiry Date", "Status"];
        const eRows = stockInLog.map(i => [i.receiptNumber, customers.find(c => c.id === i.customerId)?.name, `${i.bagsCount} Bags`, i.expiryDate, Math.ceil((new Date(i.expiryDate) - new Date()) / 86400000) < 30 ? "⚠️ Soon" : "✅ Safe"]);
        return <ReportTable title={<span><RiAlarmWarningLine className="inline mr-2 text-rose-600"/>Stock Expiry Alert</span>} headers={eHeaders} rows={eRows} onExportExcel={() => exportToExcel("Expiry", eHeaders, eRows)} onExportPDF={exportToPDF} />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 no-print">
        <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center"><RiBarChartBoxLine className="mr-2"/>Central Analytics & Report Hub</h3>
        <div className="flex flex-wrap gap-2">
          {[
            { id: "stockIn", label: "Stock In", icon: <RiInboxArchiveLine /> },
            { id: "stockOut", label: "Stock Out", icon: <RiInboxUnarchiveLine /> },
            { id: "customer", label: "Customers", icon: <RiUserLine /> },
            { id: "variety", label: "Varieties", icon: <RiPlantLine /> },
            { id: "coldRoom", label: "Cold Rooms", icon: <RiFridgeLine /> },
            { id: "rack", label: "Racks", icon: <RiLayoutGridLine /> },
            { id: "billing", label: "Billing", icon: <RiMoneyDollarCircleLine /> },
            { id: "expiry", label: "Expiry", icon: <RiAlarmWarningLine /> }
          ].map(tab => (
            <button key={tab.id} onClick={() => setSelectedReport(tab.id)} className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition ${selectedReport === tab.id ? "bg-indigo-600 text-white shadow-md" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 print:border-0 print:shadow-none print:p-0">{renderReportTable()}</div>
      <style>{`@media print { body * { visibility: hidden; } .print-area, .print-area * { visibility: visible; } .print-area { position: absolute; left: 0; top: 0; width: 100%; } .no-print { display: none !important; } }`}</style>
    </div>
  );
};

const ReportTable = ({ title, headers, rows, onExportExcel, onExportPDF }) => (
  <div className="print-area space-y-6">
    <div className="flex flex-col sm:flex-row justify-between items-center border-b border-slate-100 pb-4">
      <h2 className="text-xl font-black text-slate-800">{title}</h2>
      <div className="flex gap-2 no-print">
        <button onClick={onExportExcel} className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center gap-2"><LuFileSpreadsheet /> Excel</button>
        <button onClick={onExportPDF} className="px-4 py-2 bg-rose-600 text-white font-bold rounded-xl text-xs flex items-center gap-2"><LuFileText /> PDF</button>
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead><tr className="border-b-2 border-slate-100 text-xs font-bold text-slate-400 uppercase">{headers.map((h, i) => <th key={i} className="py-3 px-2">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-600">{rows.length > 0 ? rows.map((row, rIdx) => <tr key={rIdx}>{row.map((cell, cIdx) => <td key={cIdx} className="py-3 px-2 font-semibold text-slate-800">{cell}</td>)}</tr>) : <tr><td colSpan={headers.length} className="text-center py-8 text-slate-400">❌ No records found.</td></tr>}</tbody>
      </table>
    </div>
  </div>
);

export default ReportsView;