import React, { useState, useEffect } from 'react';
import { db } from "../firebase/firebaseConfig";
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  deleteDoc, 
  updateDoc 
} from "firebase/firestore";
import { RiPlayListAddLine, RiSearchLine, RiDeleteBin6Line, RiEdit2Line, RiCloseLine, RiCheckLine } from 'react-icons/ri';

const VarietiesView = () => {
  const [varieties, setVarieties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Add Form States
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Active');

  // Edit States
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('Active');

  // Fetch Varieties from Firestore (Real-time)
  useEffect(() => {
    if (!db) {
      console.error("Database instance missing!");
      setLoading(false);
      return;
    }

    const varietiesCollection = collection(db, "varieties");

    const unsubscribe = onSnapshot(varietiesCollection, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setVarieties(list);
      setLoading(false);
    }, (error) => {
      console.error("Error loading varieties:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Add Variety
  const handleAddVariety = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      await addDoc(collection(db, "varieties"), {
        name: name.trim(),
        description: description.trim(),
        status: status,
        createdAt: new Date().toISOString()
      });
      // Form reset
      setName('');
      setDescription('');
      setStatus('Active');
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding variety:", error);
      alert("Variety add karne mein masla hua!");
    }
  };

  // Delete Variety
  const handleDelete = async (id) => {
    if (window.confirm("Kya aap is variety ko delete karna chahte hain?")) {
      try {
        await deleteDoc(doc(db, "varieties", id));
      } catch (error) {
        console.error("Error deleting variety:", error);
      }
    }
  };

  // Start Edit Mode
  const startEdit = (variety) => {
    setEditingId(variety.id);
    setEditName(variety.name || '');
    setEditDescription(variety.description || '');
    setEditStatus(variety.status || 'Active');
  };

  // Save Edit
  const handleSaveEdit = async (id) => {
    if (!editName.trim()) return;
    try {
      const docRef = doc(db, "varieties", id);
      await updateDoc(docRef, {
        name: editName.trim(),
        description: editDescription.trim(),
        status: editStatus
      });
      setEditingId(null);
    } catch (error) {
      console.error("Error updating variety:", error);
    }
  };

  // Search Filter
  const filteredVarieties = varieties.filter(v => 
    v.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. Add Variety Form Section (Toggleable) */}
      {isAdding && (
        <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">Add New Potato Variety</h3>
            <button 
              onClick={() => setIsAdding(false)} 
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"
            >
              <RiCloseLine size={20} />
            </button>
          </div>
          <form onSubmit={handleAddVariety} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Variety Name</label>
                <input
                  type="text"
                  placeholder="e.g. Asterix, Santana, Hermes"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Description</label>
              <textarea
                placeholder="Write detail about crisping quality, shelf life, demand, etc..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="3"
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium rounded-xl text-sm transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl text-sm transition shadow-sm"
              >
                Save Variety
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Main Directory Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Header Controls */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative w-full md:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <RiSearchLine size={18} />
            </span>
            <input
              type="text"
              placeholder="Search variety..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-all"
            />
          </div>
          
          {!isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all"
            >
              <RiPlayListAddLine size={18} />
              Add Variety
            </button>
          )}
        </div>

        {/* Varieties Data Table */}
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading varieties...</div>
        ) : filteredVarieties.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No varieties found. Add one above!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                  <th className="p-4">Variety Name</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredVarieties.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 transition">
                    
                    {/* Variety Name */}
                    <td className="p-4">
                      {editingId === v.id ? (
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium w-full"
                          required
                        />
                      ) : (
                        <span className="font-bold text-slate-800">{v.name}</span>
                      )}
                    </td>

                    {/* Description */}
                    <td className="p-4 max-w-md">
                      {editingId === v.id ? (
                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          rows="2"
                          className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-full resize-none"
                        />
                      ) : (
                        <span className="text-slate-500">{v.description || 'No description added.'}</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      {editingId === v.id ? (
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="px-2 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      ) : (
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${v.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                          {v.status}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        {editingId === v.id ? (
                          <>
                            <button 
                              onClick={() => handleSaveEdit(v.id)}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                              title="Save Changes"
                            >
                              <RiCheckLine size={18} />
                            </button>
                            <button 
                              onClick={() => setEditingId(null)}
                              className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition"
                              title="Cancel"
                            >
                              <RiCloseLine size={18} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              onClick={() => startEdit(v)}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              title="Edit Variety"
                            >
                              <RiEdit2Line size={16} />
                            </button>
                            <button 
                              onClick={() => handleDelete(v.id)}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                              title="Delete Variety"
                            >
                              <RiDeleteBin6Line size={16} />
                            </button>
                          </>
                        )}
                      </div>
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

export default VarietiesView;