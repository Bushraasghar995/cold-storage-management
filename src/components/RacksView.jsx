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

  useEffect(() => {
    if (!db) {
      console.error("Database instance missing!");
      setLoading(false);
      return;
    }

    const roomsCollection = collection(db, "coldRooms");
    const unsubscribeRooms = onSnapshot(roomsCollection, (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setColdRooms(list);
    });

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

  const handleDelete = async (id) => {
    if (window.confirm("Kya aap is rack ko delete karna chahte hain?")) {
      try {
        await deleteDoc(doc(db, "racks", id));
      } catch (error) {
        console.error("Error deleting rack:", error);
      }
    }
  };

  const startEdit = (rack) => {
    setEditingId(rack.id);
    setEditRackNumber(rack.rackNumber || '');
    setEditColdRoomId(rack.coldRoomId || '');
    setEditMaxCapacity(rack.maxCapacity || '');
    setEditOccupiedBags(rack.occupiedBags || '0');
    setEditStatus(rack.status || 'Active');
  };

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

  const getColdRoomName = (roomId) => {
    const room = coldRooms.find(r => r.id === roomId);
    return room ? room.roomNumber : 'Unknown Room';
  };

  const filteredRacks = racks.filter(r => {
    const rName = r.rackNumber?.toLowerCase() || '';
    const roomName = getColdRoomName(r.coldRoomId).toLowerCase();
    const query = searchTerm.toLowerCase();
    return rName.includes(query) || roomName.includes(query);
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* ADD RACK MODAL POPUP */}
      {isAdding && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-800">Add New Rack</h3>
              <button 
                onClick={() => setIsAdding(false)} 
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500"
              >
                <RiCloseLine size={24} />
              </button>
            </div>
            <form onSubmit={handleAddRack} className="space-y-4">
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Max Capacity</label>
                    <input type="number" value={maxCapacity} onChange={(e) => setMaxCapacity(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Occupied Bags</label>
                    <input type="number" value={occupiedBags} onChange={(e) => setOccupiedBags(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white">
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Full">Full</option>
                </select>
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-lg">Save Rack</button>
            </form>
          </div>
        </div>
      )}

      {/* Directory & Table Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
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
          <button 
            onClick={() => setIsAdding(true)}
            className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md flex items-center justify-center gap-2"
          >
            <RiPlayListAddLine size={18} /> Add Rack
          </button>
        </div>

        {/* Data Table */}
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading racks...</div>
        ) : filteredRacks.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No Racks found.</div>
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
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-slate-800">
                        {editingId === r.id ? <input className="border rounded px-2 w-20" value={editRackNumber} onChange={(e) => setEditRackNumber(e.target.value)} /> : r.rackNumber}
                      </td>
                      <td className="p-4 text-slate-500 font-medium">
                        {editingId === r.id ? (
                          <select className="border rounded px-2" value={editColdRoomId} onChange={(e) => setEditColdRoomId(e.target.value)}>
                            {coldRooms.map(room => <option key={room.id} value={room.id}>{room.roomNumber}</option>)}
                          </select>
                        ) : getColdRoomName(r.coldRoomId)}
                      </td>
                      <td className="p-4">
                        {editingId === r.id ? <input type="number" className="border rounded px-2 w-16" value={editMaxCapacity} onChange={(e) => setEditMaxCapacity(e.target.value)} /> : r.maxCapacity}
                      </td>
                      <td className="p-4">
                        {editingId === r.id ? <input type="number" className="border rounded px-2 w-16" value={editOccupiedBags} onChange={(e) => setEditOccupiedBags(e.target.value)} /> : r.occupiedBags}
                      </td>
                      <td className="p-4 font-bold text-slate-700">{available}</td>
                      <td className="p-4">
                        {editingId === r.id ? (
                          <select className="border rounded px-2" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                            <option>Active</option><option>Maintenance</option><option>Full</option>
                          </select>
                        ) : <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[r.status] || 'bg-slate-100'}`}>{r.status}</span>}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                           {editingId === r.id ? (
                              <>
                                <button onClick={() => handleSaveEdit(r.id)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"><RiCheckLine size={18} /></button>
                                <button onClick={() => setEditingId(null)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"><RiCloseLine size={18} /></button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => startEdit(r)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><RiEdit2Line size={16} /></button>
                                <button onClick={() => handleDelete(r.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"><RiDeleteBin6Line size={16} /></button>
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