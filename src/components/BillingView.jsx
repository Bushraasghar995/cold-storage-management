import React, { useState, useEffect, useRef } from "react";

const BillingView = ({ stockInLog = [], customers = [] }) => {
  const [selectedReceipt, setSelectedReceipt] = useState("");
  const [ratePerBag, setRatePerBag] = useState(10); // Default Rs. 10 per bag per month
  const [laborCharges, setLaborCharges] = useState(500); // Fixed or customizable labor cost
  const [paymentStatus, setPaymentStatus] = useState("Unpaid");
  
  // Invoice Details State
  const [invoiceDetails, setInvoiceDetails] = useState(null);
  
  const invoiceRef = useRef();

  // Selected Receipt badalne par automatic data extract aur billing calculate karna
  useEffect(() => {
    if (!selectedReceipt) {
      setInvoiceDetails(null);
      return;
    }

    const stockItem = stockInLog.find(item => item.receiptNumber === selectedReceipt);
    if (!stockItem) return;

    const customer = customers.find(c => c.id === stockItem.customerId);
    const customerName = customer ? customer.name : "Unknown Customer";

    // Duration Calculation (Difference between Entry Date and Current Date)
    const entryDateObj = new Date(stockItem.entryDate);
    const currentDateObj = new Date(); // Current system date
    
    // Total months calculation
    let monthsDifference = (currentDateObj.getFullYear() - entryDateObj.getFullYear()) * 12 + (currentDateObj.getMonth() - entryDateObj.getMonth());
    
    // Agar less than 1 month hai, toh hum safe side default 1 month billing charge karenge
    if (monthsDifference <= 0) {
      monthsDifference = 1;
    }

    const totalBags = stockItem.bagsCount;
    const totalWeight = stockItem.totalWeight;
    
    // Total Storage Cost = Bags * Rate * Months
    const storageCharges = totalBags * ratePerBag * monthsDifference;
    const totalAmount = storageCharges + Number(laborCharges);

    setInvoiceDetails({
      receiptNumber: stockItem.receiptNumber,
      customerName: customerName,
      totalBags: totalBags,
      totalWeight: totalWeight,
      storageDuration: `${monthsDifference} Month(s)`,
      storageCharges: storageCharges,
      laborCharges: Number(laborCharges),
      totalAmount: totalAmount,
      entryDate: stockItem.entryDate,
      billingDate: currentDateObj.toISOString().split('T')[0]
    });

  }, [selectedReceipt, ratePerBag, laborCharges, stockInLog, customers]);

  // Clean JavaScript Print Functionality
  const handlePrint = () => {
    const printContent = invoiceRef.current.innerHTML;
    const originalContent = document.body.innerHTML;

    // Sirf invoice wale div ko body ke andar temporaily set kar ke print dialog chalate hain
    document.body.innerHTML = `
      <div style="padding: 20px; font-family: sans-serif; background: #fff; color: #000;">
        ${printContent}
      </div>
    `;
    
    window.print();
    
    // Print window band hone ke baad website ka original state/code wapis load kar dete hain
    document.body.innerHTML = originalContent;
    window.location.reload(); // Quick refresh taake React states smoothly reset ho jayein
  };

  return (
    <div className="space-y-6">
      
      {/* BILLING GENERATION FORM */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Generate Storage Invoice
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Receipt Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Receipt Number</label>
            <select
              value={selectedReceipt}
              onChange={(e) => setSelectedReceipt(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">-- Select Receipt --</option>
              {stockInLog.map((log) => (
                <option key={log.id} value={log.receiptNumber}>
                  {log.receiptNumber} ({log.bagsCount} Bags)
                </option>
              ))}
            </select>
          </div>

          {/* Storage Rate Per Month */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Storage Rate (Rs / Bag / Month)</label>
            <input
              type="number"
              value={ratePerBag}
              onChange={(e) => setRatePerBag(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. 10"
              min="1"
            />
          </div>

          {/* Labor / Handling Charges */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Labor/Handling Cost (Rs)</label>
            <input
              type="number"
              value={laborCharges}
              onChange={(e) => setLaborCharges(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. 500"
              min="0"
            />
          </div>

          {/* Payment Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Unpaid">Unpaid</option>
              <option value="Paid">Paid</option>
              <option value="Partially Paid">Partially Paid</option>
            </select>
          </div>

        </div>
      </div>

      {/* DYNAMIC INVOICE PREVIEW */}
      {invoiceDetails ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 max-w-3xl mx-auto">
          
          {/* Printable Area Wrapper */}
          <div ref={invoiceRef} className="space-y-6">
            
            {/* Invoice Header */}
            <div className="flex justify-between items-start border-b border-slate-100 pb-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #f1f5f9', paddingBottom: '24px' }}>
              <div>
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h2 className="text-2xl font-black text-slate-800 mt-2" style={{ fontSize: '24px', fontWeight: '900', color: '#1e293b', marginTop: '8px' }}>COLD STORAGE SYSTEM</h2>
                <p className="text-xs text-slate-500 mt-1" style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Main Bypass Road, Sahiwal</p>
                <p className="text-xs text-slate-500" style={{ fontSize: '12px', color: '#64748b' }}>Contact: +92 300 1234567</p>
              </div>
              <div className="text-right" style={{ textAlign: 'right' }}>
                <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full uppercase tracking-wider" style={{ padding: '4px 12px', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '12px', fontWeight: '700', borderRadius: '9999px', textTransform: 'uppercase' }}>
                  Invoice
                </span>
                <h4 className="text-sm font-semibold text-slate-700 mt-3" style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginTop: '12px' }}>Receipt #: {invoiceDetails.receiptNumber}</h4>
                <p className="text-xs text-slate-500" style={{ fontSize: '12px', color: '#64748b' }}>Invoice Date: {invoiceDetails.billingDate}</p>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider" style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Billed To:</p>
                <h3 className="font-extrabold text-slate-800 text-base" style={{ fontSize: '16px', fontWeight: '800', color: '#1e293b' }}>{invoiceDetails.customerName}</h3>
                <p className="text-xs text-slate-500" style={{ fontSize: '12px', color: '#64748b' }}>Regular Customer</p>
              </div>
              <div className="text-right" style={{ textAlign: 'right' }}>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider" style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Storage Details:</p>
                <p className="text-xs text-slate-600 mt-1" style={{ fontSize: '12px', color: '#475569', marginTop: '4px' }}><span style={{ fontWeight: '600' }}>In Date:</span> {invoiceDetails.entryDate}</p>
                <p className="text-xs text-slate-600" style={{ fontSize: '12px', color: '#475569' }}><span style={{ fontWeight: '600' }}>Duration:</span> {invoiceDetails.storageDuration}</p>
              </div>
            </div>

            {/* Inventory Detail Table */}
            <table className="w-full text-left border-collapse" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr className="border-b-2 border-slate-100 text-xs font-bold text-slate-400 uppercase" style={{ borderBottom: '2px solid #f1f5f9', fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>
                  <th className="py-3" style={{ padding: '12px 0' }}>Description</th>
                  <th className="py-3 text-center" style={{ padding: '12px 0', textAlign: 'center' }}>Bags</th>
                  <th className="py-3 text-center" style={{ padding: '12px 0', textAlign: 'center' }}>Weight (Kg)</th>
                  <th className="py-3 text-right" style={{ padding: '12px 0', textAlign: 'right' }}>Unit Rate</th>
                  <th className="py-3 text-right" style={{ padding: '12px 0', textAlign: 'right' }}>Charges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm" style={{ fontSize: '14px', color: '#334155' }}>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td className="py-4 font-semibold text-slate-800" style={{ padding: '16px 0', fontWeight: '600', color: '#1e293b' }}>Potato Cold Storage Charges</td>
                  <td className="py-4 text-center text-slate-600" style={{ padding: '16px 0', textAlign: 'center', color: '#475569' }}>{invoiceDetails.totalBags} Bags</td>
                  <td className="py-4 text-center text-slate-600" style={{ padding: '16px 0', textAlign: 'center', color: '#475569' }}>{invoiceDetails.totalWeight} Kg</td>
                  <td className="py-4 text-right text-slate-600" style={{ padding: '16px 0', textAlign: 'right', color: '#475569' }}>Rs. {ratePerBag}/Bag</td>
                  <td className="py-4 text-right font-semibold text-slate-800" style={{ padding: '16px 0', textAlign: 'right', fontWeight: '600', color: '#1e293b' }}>Rs. {invoiceDetails.storageCharges}</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td className="py-4 font-semibold text-slate-800" style={{ padding: '16px 0', fontWeight: '600', color: '#1e293b' }}>Labor, Loading & Unloading Cost</td>
                  <td className="py-4 text-center text-slate-600" style={{ padding: '16px 0', textAlign: 'center', color: '#475569' }}>-</td>
                  <td className="py-4 text-center text-slate-600" style={{ padding: '16px 0', textAlign: 'center', color: '#475569' }}>-</td>
                  <td className="py-4 text-right text-slate-600" style={{ padding: '16px 0', textAlign: 'right', color: '#475569' }}>-</td>
                  <td className="py-4 text-right font-semibold text-slate-800" style={{ padding: '16px 0', textAlign: 'right', fontWeight: '600', color: '#1e293b' }}>Rs. {invoiceDetails.laborCharges}</td>
                </tr>
              </tbody>
            </table>

            {/* Grand Total Calculations */}
            <div className="flex justify-between items-start border-t border-slate-100 pt-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
              <div>
                <p className="text-xs text-slate-400 font-bold uppercase" style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Payment Status:</p>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase mt-1" style={{ 
                  display: 'inline-flex', 
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 12px', 
                  borderRadius: '9999px', 
                  fontSize: '12px', 
                  fontWeight: '700', 
                  textTransform: 'uppercase', 
                  marginTop: '4px',
                  backgroundColor: paymentStatus === 'Paid' ? '#d1fae5' : paymentStatus === 'Partially Paid' ? '#fef3c7' : '#fee2e2',
                  color: paymentStatus === 'Paid' ? '#065f46' : paymentStatus === 'Partially Paid' ? '#92400e' : '#991b1b'
                }}>
                  {paymentStatus === 'Paid' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  )}
                  {paymentStatus === 'Partially Paid' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  )}
                  {paymentStatus === 'Unpaid' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                  )}
                  {paymentStatus}
                </span>
              </div>
              <div className="w-64 space-y-2" style={{ width: '256px' }}>
                <div className="flex justify-between text-sm" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
                  <span className="text-slate-500" style={{ color: '#64748b' }}>Subtotal</span>
                  <span className="font-semibold text-slate-800" style={{ fontWeight: '600', color: '#1e293b' }}>Rs. {invoiceDetails.storageCharges}</span>
                </div>
                <div className="flex justify-between text-sm" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
                  <span className="text-slate-500" style={{ color: '#64748b' }}>Labor Charges</span>
                  <span className="font-semibold text-slate-800" style={{ fontWeight: '600', color: '#1e293b' }}>Rs. {invoiceDetails.laborCharges}</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-slate-200 pt-2" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '700', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                  <span className="text-slate-800" style={{ color: '#1e293b' }}>Total Amount</span>
                  <span className="text-indigo-600" style={{ color: '#4f46e5' }}>Rs. {invoiceDetails.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Terms and Signatures */}
            <div className="border-t border-slate-100 pt-6 flex justify-between items-center text-xs text-slate-400" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '24px', fontSize: '12px', color: '#94a3b8' }}>
              <div>
                <p className="font-semibold text-slate-500" style={{ fontWeight: '600', color: '#64748b' }}>Thank you for your business!</p>
                <p>Ensure invoice settlement before cargo release.</p>
              </div>
              <div className="text-center w-40 border-t border-slate-200 pt-2" style={{ textAlign: 'center', width: '160px', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                <p className="font-bold text-slate-600" style={{ fontWeight: '700', color: '#475569' }}>Authorized Signature</p>
              </div>
            </div>

          </div>

          {/* ACTION BUTTONS */}
          <div className="mt-8 flex gap-4 justify-end">
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm flex items-center gap-2 shadow-sm transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Invoice
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-sm flex items-center gap-2 shadow-sm transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF
            </button>
          </div>

        </div>
      ) : (
        <div className="bg-slate-50/60 border-2 border-dashed border-slate-200/80 p-12 rounded-2xl text-center text-slate-400 flex flex-col items-center justify-center">
          <svg className="w-12 h-12 text-slate-300 mb-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm font-semibold max-w-md leading-relaxed text-slate-500">
            Please select a Receipt Number from the dropdown above to compute and preview the complete invoice.
          </p>
        </div>
      )}
    </div>
  );
};

export default BillingView;