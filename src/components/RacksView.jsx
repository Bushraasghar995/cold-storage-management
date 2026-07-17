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

const RacksView = () => {
  const [racks, setRacks] = useState([]);
  const [coldRooms, setColdRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Add Form States
  const [isAdding, setIsAdding] = useState(false);
  const [rackNumber, setRackNumber] = useState('');
  const [coldRoomId, setColdRoomId] = useState('');
  const [maxCapacity, setMaxCapacity] = useState('');
  const [occupiedBags, setOccupiedBags] = useState('0');
  const [status, setStatus] = useState('Active');

  // Edit States
  const [editingId, setEditingId] = useState(null);
  const [editRackNumber, setEditRackNumber] = useState('');
  const [editColdRoomId, setEditColdRoomId] = useState('');
  const [editMaxCapacity, setEditMaxCapacity] = useState('');
  const [editOccupiedBags, setEditOccupiedBags] = useState('');
  const [editStatus, setEditStatus] = useState('Active');

  // 1. Fetch Cold Rooms & Racks from Firestore (Real-time)
  useEffect(() => {
    if (!db) {
      console.error("Database instance missing!");
      setLoading(false);
      return;
    }

    // Cold Rooms load karna zaroori hai drop-down ke liye
    const roomsCollection = collection(db, "coldRooms");
    const unsubscribeRooms = onSnapshot(roomsCollection, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setColdRooms(list);
    });

    // Racks collection fetch karna
    const racksCollection = collection(db, "racks");
    const unsubscribeRacks = onSnapshot(racksCollection, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setRacks(list);
      setLoading(false);
    }, (error) => {
      console.error("Error loading racks:", error);
      setLoading(false);
    });

    return () => {
      unsubscribeRooms();
      unsubscribeRacks();
    };
  }, []);

  // Add Rack
  const handleAddRack = async (e) => {
    e.preventDefault();
    if (!rackNumber.trim() || !coldRoomId || !maxCapacity) {
      alert("Please fill all required fields!");
      return;
    }

    try {
      await addDoc(collection(db, "racks"), {
        rackNumber: rackNumber.trim(),
        coldRoomId: coldRoomId,
        maxCapacity: Number(maxCapacity),
        occupiedBags: Number(occupiedBags) || 0,
        status: status,
        createdAt: new Date().toISOString()
      });

      // Form Reset
      setRackNumber('');
      setColdRoomId('');
      setMaxCapacity('');
      setOccupiedBags('0');
      setStatus('Active');
      setIsAdding(false);
    } catch (error) {
      console.error("Error adding rack:", error);
      alert("Rack add karne mein masla hua!");
    }
  };

  // Delete Rack
  const handleDelete = async (id) => {
    if (window.confirm("Kya aap is rack ko delete karna chahte hain?")) {
      try {
        await deleteDoc(doc(db, "racks", id));
      } catch (error) {
        console.error("Error deleting rack:", error);
      }
    }
  };

  // Start Edit Mode
  const startEdit = (rack) => {
    setEditingId(rack.id);
    setEditRackNumber(rack.rackNumber || '');
    setEditColdRoomId(rack.coldRoomId || '');
    setEditMaxCapacity(rack.maxCapacity || '');
    setEditOccupiedBags(rack.occupiedBags || '0');
    setEditStatus(rack.status || 'Active');
  };

  // Save Edit
  const handleSaveEdit = async (id) => {
    if (!editRackNumber.trim() || !editColdRoomId || !editMaxCapacity) return;
    try {
      const docRef = doc(db, "racks", id);
      await updateDoc(docRef, {
        rackNumber: editRackNumber.trim(),
        coldRoomId: editColdRoomId,
        maxCapacity: Number(editMaxCapacity),
        occupiedBags: Number(editOccupiedBags) || 0,
        status: editStatus
      });
      setEditingId(null);
    } catch (error) {
      console.error("Error updating rack:", error);
    }
  };

  // Helper function to get Cold Room Name/Number by ID
  const getColdRoomName = (roomId) => {
    const room = coldRooms.find(r => r.id === roomId);
    return room ? room.roomNumber : 'Unknown Room';
  };

  // Search Filter (by rack number or cold room name)
  const filteredRacks = racks.filter(r => {
    const rName = r.rackNumber?.toLowerCase() || '';
    const roomName = getColdRoomName(r.coldRoomId).toLowerCase();
    const query = searchTerm.toLowerCase();
    return rName.includes(query) || roomName.includes(query);
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. Add Rack Form Section */}
      {isAdding && (
        <div className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-slate-800">Add New Rack</h3>
            <button 
              onClick={() => setIsAdding(false)} 
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"
            >
              <RiCloseLine size={20} />
            </button>
          </div>
          <form onSubmit={handleAddRack} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Rack Number / Name</label>
                <input
                  type="text"
                  placeholder="e.g. Rack-01, R-15"
                  value={rackNumber}
                  onChange={(e) => setRackNumber(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Cold Room</label>
                <select
                  value={coldRoomId}
                  onChange={(e) => setColdRoomId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
                  required
                >
                  <option value="">Select Cold Room...</option>
                  {coldRooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.roomNumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Maximum Capacity (Bags)</label>
                <input
                  type="number"
                  placeholder="e.g. 100"
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Occupied Bags</label>
                <input
                  type="number"
                  placeholder="e.g. 0"
                  value={occupiedBags}
                  onChange={(e) => setOccupiedBags(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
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
                Save Rack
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
              placeholder="Search rack or room..."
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
              Add Rack
            </button>
          )}
        </div>

        {/* Data Table */}
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading racks...</div>
        ) : filteredRacks.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No Racks found. Add one above!</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
                  <th className="p-4">Rack Number</th>
                  <th className="p-4">Cold Room</th>
                  <th className="p-4">Max Capacity</th>
                  <th className="p-4">Occupied Bags</th>
                  <th className="p-4">Available Space</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {filteredRacks.map((r) => {
                  const available = r.maxCapacity - r.occupiedBags;
                  const statusColors = {
                    Active: 'bg-emerald-50 text-emerald-700',
                    Maintenance: 'bg-amber-50 text-amber-700',
                    Full: 'bg-rose-50 text-rose-700'
                  };

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/50 transition">
                      
                      {/* Rack Number */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <input
                            type="text"
                            value={editRackNumber}
                            onChange={(e) => setEditRackNumber(e.target.value)}
                            className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium w-full"
                            required
                          />
                        ) : (
                          <span className="font-bold text-slate-800">{r.rackNumber}</span>
                        )}
                      </td>

                      {/* Cold Room Select */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <select
                            value={editColdRoomId}
                            onChange={(e) => setEditColdRoomId(e.target.value)}
                            className="px-2 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white w-full"
                            required
                          >
                            <option value="">Select Room...</option>
                            {coldRooms.map((room) => (
                              <option key={room.id} value={room.id}>
                                {room.roomNumber}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-slate-500 font-medium">{getColdRoomName(r.coldRoomId)}</span>
                        )}
                      </td>

                      {/* Max Capacity */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <input
                            type="number"
                            value={editMaxCapacity}
                            onChange={(e) => setEditMaxCapacity(e.target.value)}
                            className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-24"
                            required
                          />
                        ) : (
                          <span>{r.maxCapacity}</span>
                        )}
                      </td>

                      {/* Occupied Bags */}
                      <td className="p-4">
                        {editingId === r.id ? (
                          <input
                            type="number"
                            value={editOccupiedBags}
                            onChange={(e) => setEditOccupiedBags(e.target.value)}
                            className="px-3 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-24"
                          />
                        ) : (
                          <span>{r.occupiedBags}</span>
                        )}
                      </td>

                      {/* Available Space */}
                      <td className="p-4 font-semibold text-slate-700">
                        {editingId === r.id ? (
                          <span className="text-slate-400 text-xs italic">Auto Calculated</span>
                        ) : (
                          <span className={available < 10 ? "text-rose-600 font-bold animate-pulse" : "text-slate-700"}>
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
                                title="Edit Rack"
                              >
                                <RiEdit2Line size={16} />
                              </button>
                              <button 
                                onClick={() => handleDelete(r.id)}
                                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Delete Rack"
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

export default RacksView;