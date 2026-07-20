import React, { useState, useEffect } from "react";

const CustomersView = ({ 
  customers = [], 
  onAddCustomer,
  onEditCustomer,
  onDeleteCustomer
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCustomerId, setCurrentCustomerId] = useState(null);
  
  // Local state for UI updates
  const [localCustomers, setLocalCustomers] = useState(customers);
  
  // Sync if parent prop changes
  useEffect(() => {
    if (customers && customers.length > 0) {
      setLocalCustomers(customers);
    }
  }, [customers]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // --- OPEN MODAL FOR ADD NEW ---
  const openAddModal = () => {
    setIsEditing(false);
    setCurrentCustomerId(null);
    setFormData({ name: "", email: "", phone: "", address: "" });
    setIsModalOpen(true);
  };

  // --- OPEN MODAL FOR EDIT ---
  const openEditModal = (customer) => {
    setIsEditing(true);
    setCurrentCustomerId(customer.id);
    setFormData({
      name: customer.name,
      email: customer.email || "",
      phone: customer.phone,
      address: customer.address || ""
    });
    setIsModalOpen(true);
  };

  // --- DELETE CUSTOMER FUNCTION ---
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      // Local state update
      const updated = localCustomers.filter(c => c.id !== id);
      setLocalCustomers(updated);
      
      // Trigger parent callback if available
      if (typeof onDeleteCustomer === "function") {
        onDeleteCustomer(id);
      }
    }
  };

  // --- SUBMIT (ADD OR EDIT) ---
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone) {
      alert("Name and Phone are required!");
      return;
    }

    if (isEditing) {
      // --- HANDLE EDIT LOGIC ---
      const updatedCustomers = localCustomers.map((cust) => 
        cust.id === currentCustomerId ? { ...cust, ...formData } : cust
      );
      setLocalCustomers(updatedCustomers);

      if (typeof onEditCustomer === "function") {
        onEditCustomer({ id: currentCustomerId, ...formData });
      }
    } else {
      // --- HANDLE ADD LOGIC ---
      const newCustomer = {
        id: Date.now().toString(),
        ...formData
      };
      setLocalCustomers((prev) => [...prev, newCustomer]);

      if (typeof onAddCustomer === "function") {
        onAddCustomer(newCustomer);
      }
    }

    // Reset and Close
    setFormData({ name: "", email: "", phone: "", address: "" });
    setIsModalOpen(false);
    setIsEditing(false);
    setCurrentCustomerId(null);
  };

  return (
    <div className="space-y-6 w-full text-slate-700 font-sans">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center pb-2 pt-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Customers</h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Manage and review your business clients directory</p>
        </div>
        
        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-all duration-200 active:scale-95"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Customer
        </button>
      </div>

      {/* DIRECTORY TABLE */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-50">
          <h4 className="font-semibold text-slate-800 text-sm">Customers Directory</h4>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-semibold uppercase text-slate-400 tracking-wider">
                <th className="py-3.5 px-6">Name</th>
                <th className="py-3.5 px-6">Email</th>
                <th className="py-3.5 px-6">Phone</th>
                <th className="py-3.5 px-6">Address</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs font-medium text-slate-600">
              {localCustomers.length > 0 ? (
                localCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="py-4 px-6 text-slate-800 font-semibold">{cust.name}</td>
                    <td className="py-4 px-6 text-slate-500 font-normal">{cust.email || "—"}</td>
                    <td className="py-4 px-6 font-mono text-slate-600">{cust.phone}</td>
                    <td className="py-4 px-6 text-slate-500 font-normal">{cust.address || "—"}</td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button 
                        type="button" 
                        onClick={() => openEditModal(cust)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 rounded-md transition"
                      >
                        Edit
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleDelete(cust.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 rounded-md transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400 text-xs font-medium">
                    No customers found. Click "Add Customer" to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL POP-UP (DYNAMIC FOR ADD & EDIT) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-100 shadow-2xl relative">
            
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-bold text-slate-800 tracking-tight">
                {isEditing ? "Edit Customer" : "Add Customer"}
              </h3>
              <button 
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-50"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">Customer Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g. Ali Khan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. ali.khan@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="e.g. 0300-1234567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1.5">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="e.g. Main Market, Lahore"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition-all"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold tracking-wide shadow-sm transition-all active:scale-[0.99]"
                >
                  {isEditing ? "Save Changes" : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersView;