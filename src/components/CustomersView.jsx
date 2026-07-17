import React, { useState, useEffect } from "react";
import { db } from "../firebase/firebaseConfig";
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  deleteDoc, 
  updateDoc 
} from "firebase/firestore";

const CustomersView = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  
  // Edit states
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");

  // Firestore se customers live fetch karna
  useEffect(() => {
    if (!db) {
      console.error("Database instance missing!");
      setLoading(false);
      return;
    }

    // "customers" collection ka reference
    const customersCollection = collection(db, "customers");

    // Real-time listener
    const unsubscribe = onSnapshot(customersCollection, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setCustomers(list);
      setLoading(false);
    }, (error) => {
      console.error("Error loading customers:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Add Customer (Firestore style)
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    try {
      await addDoc(collection(db, "customers"), {
        name: name.trim(),
        phone: phone.trim(),
        createdAt: new Date().toISOString()
      });
      setName("");
      setPhone("");
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Customer add karne mein masla hua!");
    }
  };

  // Delete Customer (Firestore style)
  const handleDelete = async (id) => {
    if (window.confirm("Kya aap is customer ko delete karna chahte hain?")) {
      try {
        await deleteDoc(doc(db, "customers", id));
      } catch (error) {
        console.error("Error deleting customer:", error);
      }
    }
  };

  // Edit mode start
  const startEdit = (customer) => {
    setEditingId(customer.id);
    setEditName(customer.name || "");
    setEditPhone(customer.phone || "");
  };

  // Save Edit (Firestore style)
  const handleSaveEdit = async (id) => {
    if (!editName.trim() || !editPhone.trim()) return;
    try {
      const docRef = doc(db, "customers", id);
      await updateDoc(docRef, {
        name: editName.trim(),
        phone: editPhone.trim()
      });
      setEditingId(null);
    } catch (error) {
      console.error("Error updating customer:", error);
    }
  };

  return (
    <div className="space-y-8">
      {/* Form Section */}
      <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-xl">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Add New Customer</h3>
        <form onSubmit={handleAddCustomer} className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Customer Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            required
          />
          <input
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            required
          />
          <button
            type="submit"
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition text-sm shrink-0"
          >
            Add Customer
          </button>
        </form>
      </div>

      {/* Customers List Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50">
          <h3 className="text-lg font-bold text-slate-800">Customers Directory</h3>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading customers...</div>
        ) : !customers || customers.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No customers found. Add one above!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      {editingId === cust.id ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm w-full"
                        />
                      ) : (
                        <span className="font-medium text-slate-900">{cust.name}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {editingId === cust.id ? (
                        <input
                          type="text"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm w-full"
                        />
                      ) : (
                        cust.phone
                      )}
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {editingId === cust.id ? (
                        <>
                          <button
                            onClick={() => handleSaveEdit(cust.id)}
                            className="text-emerald-600 hover:text-emerald-700 font-medium text-xs px-2 py-1 bg-emerald-50 rounded"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-slate-500 hover:text-slate-600 font-medium text-xs px-2 py-1 bg-slate-100 rounded"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(cust)}
                            className="text-indigo-600 hover:text-indigo-700 font-medium text-xs px-2 py-1 bg-indigo-50 rounded"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(cust.id)}
                            className="text-rose-600 hover:text-rose-700 font-medium text-xs px-2 py-1 bg-rose-50 rounded"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomersView;