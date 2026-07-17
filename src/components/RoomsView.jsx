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

const RoomsView = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Add Form States
  const [isAdding, setIsAdding] = useState(false);
  const [roomNumber, setRoomNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [occupiedCapacity, setOccupiedCapacity] = useState('0');
  const [status, setStatus] = useState('Active');

  // Edit States
  const [editingId, setEditingId] = useState(null);
  const [editRoomNumber, setEditRoomNumber] = useState('');
  const [editCapacity, setEditCapacity] = useState('');
  const [editOccupiedCapacity, setEditOccupiedCapacity] = useState('');
  const [editStatus, setEditStatus] = useState('Active');

  // Fetch Rooms from Firestore (Real-time)
  useEffect(() => {
    if (!db) {
      console.error("Database instance missing!");
      setLoading(false);
      return;
    }

    const roomsCollection = collection(db, "coldRooms");

    const unsubscribe = onSnapshot(roomsCollection, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setRooms(list);
      setLoading(false);
    }, (error) => {
      console.error("Error loading cold rooms:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Add Room
  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!roomNumber.trim() || !capacity) return;

    try {
      await addDoc(collection(db, "coldRooms"), {
        roomNumber: roomNumber.trim(),
        capacity: Number(capacity),
        occupiedCapacity: Number(occupiedCapacity) || 0,
        status: status,
        createdAt: new Date().toISOString()
      });
      
      // Reset Form
      setRoomNumber('');
      setCapacity('');
      setOccupiedCapacity('0');
      setStatus('Active');
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding cold room:", error);
      alert("Cold Room add karne mein masla hua!");
    }
  };

  // Delete Room
  const handleDelete = async (id) => {
    if (window.confirm("Kya aap is cold room ko delete karna chahte hain?")) {
      try {
        await deleteDoc(doc(db, "coldRooms", id));
      } catch (error) {
        console.error("Error deleting cold room:", error);
      }
    }
  };

  // Start Edit Mode
  const startEdit = (room) => {
    setEditingId(room.id);
    setEditRoomNumber(room.roomNumber || '');
    setEditCapacity(room.capacity || '');
    setEditOccupiedCapacity(room.occupiedCapacity || '0');
    setEditStatus(room.status || 'Active');
  };

  // Save Edit
  const handleSaveEdit = async (id) => {
    if (!editRoomNumber.trim() || !editCapacity) return;
    try {
      const docRef = doc(db, "coldRooms", id);
      await updateDoc(docRef, {
        roomNumber: editRoomNumber.trim(),
        capacity: Number(editCapacity),
        occupiedCapacity: Number(editOccupiedCapacity) || 0,
        status: editStatus
      });
      setEditingId(null);
    } catch (error) {
      console.error("Error updating cold room:", error);
    }
  };

  // Search Filter
  const filteredRooms = rooms.filter(r => 
    r.roomNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. Add Room Form Section */}
      {isAdding && (
        <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">Add New Cold Room</h3>
            <button 
              onClick={() => setIsAdding(false)} 
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"
            >
              <RiCloseLine size={20} />
            </button>
          </div>
          <form onSubmit={handleAddRoom} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Room Number / Name</label>
                <input
                  type="text"
                  placeholder="e.g. Room A, Cold Room-01"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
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
                  <option value="Maintenance">Maintenance</option>
                  <option value="Full">Full</option>
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Total Capacity (Bags)</label>
                <input
                  type="number"
                  placeholder="e.g. 1000"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Occupied Capacity (Bags)</label>
                <input
                  type="number"
                  placeholder="e.g. 0"
                  value={occupiedCapacity}
                  onChange={(e) => setOccupiedCapacity(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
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
                Save Cold Room
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Directory & Table Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="relative w-full md:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <RiSearchLine size={18} />
            </span>
            <input
              type="text"
              placeholder="Search cold room..."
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
              Add Cold Room
            </button>
          )}
        </div>

        {/* Data Table */}
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading cold rooms...</div>
        ) : filteredRooms.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No Cold Rooms found. Add one above!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                  <th className="p-4">Room Number</th>
                  <th className="p-4">Capacity (Bags)</th>
                  <th className="p-4">Occupied (Bags)</th>
                  <th className="p-4">Available (Bags)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredRooms.map((r) => {
                  const available = r.capacity - r.occupiedCapacity;
                  const statusColors = {
                    Active: 'bg-emerald-50 text-emerald-700',
                    Maintenance: 'bg-amber-50 text-amber-700',
                    Full: 'bg-rose-50 text-rose-700'
                  };

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition">
                      
                      {/* Room Number */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <input
                            type="text"
                            value={editRoomNumber}
                            onChange={(e) => setEditRoomNumber(e.target.value)}
                            className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium w-full"
                            required
                          />
                        ) : (
                          <span className="font-bold text-slate-800">{r.roomNumber}</span>
                        )}
                      </td>

                      {/* Total Capacity */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <input
                            type="number"
                            value={editCapacity}
                            onChange={(e) => setEditCapacity(e.target.value)}
                            className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-28"
                            required
                          />
                        ) : (
                          <span>{r.capacity}</span>
                        )}
                      </td>

                      {/* Occupied Capacity */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <input
                            type="number"
                            value={editOccupiedCapacity}
                            onChange={(e) => setEditOccupiedCapacity(e.target.value)}
                            className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-28"
                          />
                        ) : (
                          <span>{r.occupiedCapacity}</span>
                        )}
                      </td>

                      {/* Available Capacity */}
                      <td className="p-4 font-semibold text-slate-700">
                        {editingId === r.id ? (
                          <span className="text-slate-400 text-xs italic">Auto Calculated</span>
                        ) : (
                          <span className={available < 100 ? "text-amber-600 font-bold" : "text-slate-700"}>
                            {available}
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            className="px-2 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                          >
                            <option value="Active">Active</option>
                            <option value="Maintenance">Maintenance</option>
                            <option value="Full">Full</option>
                          </select>
                        ) : (
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[r.status] || 'bg-slate-100 text-slate-600'}`}>
                            {r.status}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          {editingId === r.id ? (
                            <>
                              <button 
                                onClick={() => handleSaveEdit(r.id)}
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
                                onClick={() => startEdit(r)}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                title="Edit Room"
                              >
                                <RiEdit2Line size={16} />
                              </button>
                              <button 
                                onClick={() => handleDelete(r.id)}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Delete Room"
                              >
                                <RiDeleteBin6Line size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomsView;