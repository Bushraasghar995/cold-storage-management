
import React, { useState, useEffect } from 'react';
import { db } from "../firebase/firebaseConfig";
import { collection, onSnapshot, addDoc, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { RiPlayListAddLine, RiSearchLine, RiDeleteBin6Line, RiEdit2Line, RiCloseLine, RiCheckLine } from 'react-icons/ri';

const RoomsView = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Form States
  const [formData, setFormData] = useState({ roomNumber: '', capacity: '', occupiedCapacity: '0', status: 'Active' });
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "coldRooms"), (snapshot) => {
      setRooms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddRoom = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, "coldRooms"), {
      ...formData,
      capacity: Number(formData.capacity),
      occupiedCapacity: Number(formData.occupiedCapacity),
      createdAt: new Date().toISOString()
    });
    setFormData({ roomNumber: '', capacity: '', occupiedCapacity: '0', status: 'Active' });
    setIsAdding(false);
  };

  const handleSaveEdit = async (id) => {
    await updateDoc(doc(db, "coldRooms", id), {
      roomNumber: editData.roomNumber,
      capacity: Number(editData.capacity),
      occupiedCapacity: Number(editData.occupiedCapacity),
      status: editData.status
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      {/* ADD POPUP MODAL */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-800">Add New Cold Room</h3>
              <button onClick={() => setIsAdding(false)} className="text-gray-400 hover:text-gray-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleAddRoom} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room Number</label>
                <input className="w-full p-2.5 border rounded-lg" value={formData.roomNumber} onChange={e => setFormData({...formData, roomNumber: e.target.value})} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Capacity</label>
                <input type="number" className="w-full p-2.5 border rounded-lg" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Occupied Capacity</label>
                <input type="number" className="w-full p-2.5 border rounded-lg" value={formData.occupiedCapacity} onChange={e => setFormData({...formData, occupiedCapacity: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select className="w-full p-2.5 border rounded-lg" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option>Active</option><option>Maintenance</option><option>Full</option>
                </select>
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold mt-2 hover:bg-blue-700 transition">Save Cold Room</button>
            </form>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex justify-between items-center">
        <div className="relative w-72">
          <RiSearchLine className="absolute left-3 top-3 text-slate-400" />
          <input placeholder="Search rooms..." className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <button onClick={() => setIsAdding(true)} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-semibold hover:bg-blue-700 transition">
          <RiPlayListAddLine /> Add Room
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Room Number</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Capacity</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Occupied</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Available</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rooms.filter(r => r.roomNumber?.toLowerCase().includes(searchTerm.toLowerCase())).map(r => (
              <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-700">{editingId === r.id ? <input className="border p-1 w-20 rounded" value={editData.roomNumber} onChange={e => setEditData({...editData, roomNumber: e.target.value})} /> : r.roomNumber}</td>
                <td className="px-6 py-4 text-slate-600">{editingId === r.id ? <input type="number" className="border p-1 w-20 rounded" value={editData.capacity} onChange={e => setEditData({...editData, capacity: e.target.value})} /> : r.capacity}</td>
                <td className="px-6 py-4 text-slate-600">{editingId === r.id ? <input type="number" className="border p-1 w-20 rounded" value={editData.occupiedCapacity} onChange={e => setEditData({...editData, occupiedCapacity: e.target.value})} /> : r.occupiedCapacity}</td>
                <td className="px-6 py-4 font-bold text-blue-600">{r.capacity - r.occupiedCapacity}</td>
                <td className="px-6 py-4">
                  {editingId === r.id ? 
                    <select className="border p-1 rounded" value={editData.status} onChange={e => setEditData({...editData, status: e.target.value})}><option>Active</option><option>Maintenance</option><option>Full</option></select> 
                    : <span className={`px-3 py-1 rounded-full text-xs font-semibold ${r.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{r.status}</span>
                  }
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center gap-3">
                    {editingId === r.id ? (
                      <button onClick={() => handleSaveEdit(r.id)} className="text-emerald-600 hover:text-emerald-800"><RiCheckLine size={20}/></button>
                    ) : (
                      <button onClick={() => {setEditingId(r.id); setEditData(r);}} className="text-slate-400 hover:text-blue-600"><RiEdit2Line size={18}/></button>
                    )}
                    <button onClick={() => deleteDoc(doc(db, "coldRooms", r.id))} className="text-slate-400 hover:text-red-600"><RiDeleteBin6Line size={18}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RoomsView;