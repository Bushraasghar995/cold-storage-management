import React, { useState, useEffect } from 'react';
import { db } from "../firebase/firebaseConfig";
import { collection, addDoc, onSnapshot, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { RiAddLine, RiSearchLine, RiDeleteBin6Line, RiCloseLine, RiInboxArchiveLine } from 'react-icons/ri';

const InventoryView = () => {
  const [stockLogs, setStockLogs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [varieties, setVarieties] = useState([]);
  const [coldRooms, setColdRooms] = useState([]);
  const [racks, setRacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [isAdding, setIsAdding] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [varietyId, setVarietyId] = useState('');
  const [bagsCount, setBagsCount] = useState('');
  const [weightPerBag, setWeightPerBag] = useState('50');
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
  const [coldRoomId, setColdRoomId] = useState('');
  const [rackId, setRackId] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!db) { setLoading(false); return; }
    const unsubCustomers = onSnapshot(collection(db, "customers"), (s) => setCustomers(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubVarieties = onSnapshot(collection(db, "varieties"), (s) => setVarieties(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubRooms = onSnapshot(collection(db, "coldRooms"), (s) => setColdRooms(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubRacks = onSnapshot(collection(db, "racks"), (s) => setRacks(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubStock = onSnapshot(collection(db, "stockInLogs"), (s) => { setStockLogs(s.docs.map(d => ({ id: d.id, ...d.data() }))); setLoading(false); });
    return () => { unsubCustomers(); unsubVarieties(); unsubRooms(); unsubRacks(); unsubStock(); };
  }, []);

  const availableRacks = racks.filter(r => {
    if (!coldRoomId) return false;
    const matchByDocId = r.coldRoomId?.toString().trim() === coldRoomId.toString().trim() || r.coldRoom?.toString().trim() === coldRoomId.toString().trim();
    if (matchByDocId) return true;
    const selectedRoom = coldRooms.find(room => room.id === coldRoomId);
    if (selectedRoom) {
      const selectedRoomNum = selectedRoom.roomNumber?.toString().trim();
      const selectedRoomName = (selectedRoom.name || selectedRoom.roomName)?.toString().trim().toLowerCase();
      if (selectedRoomNum && (r.coldRoomId?.toString().trim() === selectedRoomNum || r.coldRoom?.toString().trim() === selectedRoomNum || r.roomNumber?.toString().trim() === selectedRoomNum)) return true;
      if (selectedRoomName && (r.coldRoomId?.toLowerCase() === selectedRoomName || r.coldRoom?.toLowerCase() === selectedRoomName || r.coldRoomName?.toString().trim().toLowerCase() === selectedRoomName)) return true;
    }
    return false;
  });

  const calculateExpiryDate = (dateString) => { if (!dateString) return ''; const date = new Date(dateString); date.setMonth(date.getMonth() + 6); return date.toISOString().split('T')[0]; };
  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';
  const getVarietyName = (id) => varieties.find(v => v.id === id)?.name || 'Unknown';
  const getRoomNumber = (id) => { const room = coldRooms.find(r => r.id === id); return room ? (room.roomNumber || room.name) : 'Unknown'; };
  const getRackNumber = (id) => { const rack = racks.find(r => r.id === id); return rack ? (rack.rackNumber || rack.name || 'Unknown') : 'Unknown'; };

  const handleAddStock = async (e) => {
    e.preventDefault();
    if (!receiptNumber.trim() || !customerId || !varietyId || !bagsCount || !weightPerBag || !coldRoomId || !rackId) { alert("Please fill all required fields!"); return; }
    const bags = Number(bagsCount); const weight = Number(weightPerBag);
    try {
      await addDoc(collection(db, "stockInLogs"), { receiptNumber: receiptNumber.trim(), customerId, varietyId, bagsCount: bags, weightPerBag: weight, totalWeight: bags * weight, entryDate, expiryDate: calculateExpiryDate(entryDate), coldRoomId, rackId, remarks: remarks.trim(), createdAt: new Date().toISOString() });
      const selectedRack = racks.find(r => r.id === rackId);
      if (selectedRack) {
        const newOccupied = (Number(selectedRack.occupiedBags || selectedRack.occupiedCapacity) || 0) + bags;
        await updateDoc(doc(db, "racks", rackId), { occupiedBags: newOccupied, status: newOccupied >= (Number(selectedRack.maxCapacity || selectedRack.capacity) || 1000) ? 'Full' : 'Active' });
      }
      setReceiptNumber(''); setCustomerId(''); setVarietyId(''); setBagsCount(''); setWeightPerBag('50'); setColdRoomId(''); setRackId(''); setRemarks(''); setIsAdding(false);
    } catch (error) { console.error("Error:", error); alert("Error!"); }
  };

  const handleDelete = async (log) => {
    if (window.confirm("Delete this entry?")) {
      try {
        await deleteDoc(doc(db, "stockInLogs", log.id));
        const selectedRack = racks.find(r => r.id === log.rackId);
        if (selectedRack) {
          const newOccupied = Math.max(0, (Number(selectedRack.occupiedBags || selectedRack.occupiedCapacity) || 0) - log.bagsCount);
          await updateDoc(doc(db, "racks", log.rackId), { occupiedBags: newOccupied, status: newOccupied >= (Number(selectedRack.maxCapacity || selectedRack.capacity) || 1000) ? 'Full' : 'Active' });
        }
      } catch (error) { console.error("Error:", error); }
    }
  };

  const filteredLogs = stockLogs.filter(log => {
    const receipt = log.receiptNumber?.toLowerCase() || '';
    const custName = getCustomerName(log.customerId).toLowerCase();
    const query = searchTerm.toLowerCase();
    return receipt.includes(query) || custName.includes(query);
  });

  return (
    <div className="p-6 space-y-6 animate-fadeIn">
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="p-6 bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800">New Potato Stock In (Entry)</h3>
              <button onClick={() => setIsAdding(false)} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500">✕</button>
            </div>
            <form onSubmit={handleAddStock} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Receipt Number</label>
                  <input type="text" value={receiptNumber} onChange={(e) => setReceiptNumber(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Customer</label>
                  <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white" required>
                    <option value="">Select Customer...</option>
                    {customers.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Potato Variety</label>
                  <select value={varietyId} onChange={(e) => setVarietyId(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white" required>
                    <option value="">Select Variety...</option>
                    {varieties.map(v => (<option key={v.id} value={v.id}>{v.name}</option>))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Number of Bags</label>
                  <input type="number" value={bagsCount} onChange={(e) => setBagsCount(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Weight Per Bag (Kg)</label>
                  <input type="number" value={weightPerBag} onChange={(e) => setWeightPerBag(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" required />
                </div>
                <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Total Weight</label>
                    <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold">{(Number(bagsCount) * Number(weightPerBag)) || 0} Kg</div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Entry Date</label>
                  <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Expiry Date</label>
                    <div className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-rose-600">{calculateExpiryDate(entryDate)}</div>
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Cold Room</label>
                    <select value={coldRoomId} onChange={(e) => { setColdRoomId(e.target.value); setRackId(''); }} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white" required>
                        <option value="">Select Cold Room...</option>
                        {coldRooms.map(room => (<option key={room.id} value={room.id}>{room.roomNumber || room.name}</option>))}
                    </select>
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Rack Number</label>
                    <select value={rackId} onChange={(e) => setRackId(e.target.value)} className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white" disabled={!coldRoomId} required>
                        <option value="">Select Rack...</option>
                        {availableRacks.map(rack => (<option key={rack.id} value={rack.id}>{rack.rackNumber || rack.name}</option>))}
                    </select>
                 </div>
              </div>
              <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Remarks..." className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm h-20" />
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 border border-slate-200 rounded-xl text-sm">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-xl text-sm">Save Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Inventory</h2>
        <button onClick={() => setIsAdding(true)} className="bg-blue-600 text-white px-5 py-2 rounded-xl flex items-center gap-2"><RiInboxArchiveLine /> Stock In Entry</button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4"><input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full p-2 bg-slate-50 rounded-xl" /></div>
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr><th className="p-4">Receipt</th><th className="p-4">Customer</th><th className="p-4">Variety</th><th className="p-4">Bags</th><th className="p-4">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLogs.map(log => (
              <tr key={log.id}>
                <td className="p-4">{log.receiptNumber}</td>
                <td className="p-4">{getCustomerName(log.customerId)}</td>
                <td className="p-4">{getVarietyName(log.varietyId)}</td>
                <td className="p-4">{log.bagsCount}</td>
                <td className="p-4"><button onClick={() => handleDelete(log)} className="text-rose-600"><RiDeleteBin6Line /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryView;