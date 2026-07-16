import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase/firebaseConfig';
import { signOut } from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  updateDoc, 
  doc, 
  deleteDoc
} from 'firebase/firestore';
import { 
  RiDashboardLine, 
  RiUserSharedLine, 
  RiPlantLine, 
  RiLogoutBoxRLine,
  RiSearchLine,
  RiUser3Line,
  RiUserAddLine,
  RiPlayListAddLine,
  RiEdit2Line,
  RiDeleteBin6Line,
  RiBuildingLine,
  RiAddBoxLine,
  RiGridLine,
  RiInboxArchiveLine,
  RiInboxUnarchiveLine,
  RiBillLine,
  RiFileChartLine,
  RiPrinterLine,
  RiCloseLine
} from 'react-icons/ri';

const MainDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  
  // --- Firestore Live States ---
  const [customers, setCustomers] = useState([]);
  const [varieties, setVarieties] = useState([]);
  const [coldRooms, setColdRooms] = useState([]);
  const [racks, setRacks] = useState([]);
  const [stockInLog, setStockInLog] = useState([]);
  const [stockOutLogs, setStockOutLogs] = useState([]);
  const [billingList, setBillingList] = useState([]);

  // --- Modals Control States ---
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isVarietyModalOpen, setIsVarietyModalOpen] = useState(false);
  const [isColdRoomModalOpen, setIsColdRoomModalOpen] = useState(false);
  const [isRackModalOpen, setIsRackModalOpen] = useState(false);
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [isStockOutModalOpen, setIsStockOutModalOpen] = useState(false);

  const [isEditCustomerOpen, setIsEditCustomerOpen] = useState(false);
  const [isEditVarietyOpen, setIsEditVarietyOpen] = useState(false);
  const [isEditColdRoomOpen, setIsEditColdRoomOpen] = useState(false);
  const [isEditRackOpen, setIsEditRackOpen] = useState(false);
  
  const [selectedEditId, setSelectedEditId] = useState(null);

  // --- Forms Input States ---
  const [custForm, setCustForm] = useState({ name: '', fatherName: '', phone: '', cnic: '', address: '' });
  const [varietyForm, setVarietyForm] = useState({ name: '', description: '', status: 'Active' });
  const [coldRoomForm, setColdRoomForm] = useState({ roomNumber: '', capacity: '', status: 'Active' });
  const [rackForm, setRackForm] = useState({ roomId: '', rackNumber: '', capacity: '', status: 'Active' });
  
  // Stock In Form
  const [stockInForm, setStockInForm] = useState({ 
    customerId: '', 
    varietyId: '', 
    roomId: '', 
    rackId: '', 
    bagsCount: '', 
    weightPerBag: '50', 
    remarks: '' 
  });

  // Stock Out Form
  const [stockOutForm, setStockOutForm] = useState({ lotNumber: '', bagsReleased: '' });

  // Search Stock filters
  const [searchFilter, setSearchFilter] = useState({ lotNumber: '', customerName: '' });

  // Company Profile Settings
  const [companyProfile] = useState({
    companyName: 'Pak Cold Storage Ltd',
    phone: '+92 300 1234567',
    address: 'Sahiwal, Punjab, Pakistan'
  });

  // --- Firestore Realtime Listeners ---
  useEffect(() => {
    const unsubCustomers = onSnapshot(collection(db, 'customers'), (snap) => {
      setCustomers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubVarieties = onSnapshot(collection(db, 'varieties'), (snap) => {
      setVarieties(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubColdRooms = onSnapshot(collection(db, 'coldRooms'), (snap) => {
      setColdRooms(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubRacks = onSnapshot(collection(db, 'racks'), (snap) => {
      setRacks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubStockIn = onSnapshot(collection(db, 'stockIn'), (snap) => {
      setStockInLog(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubStockOut = onSnapshot(collection(db, 'stockOutLogs'), (snap) => {
      setStockOutLogs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubBilling = onSnapshot(collection(db, 'billing'), (snap) => {
      setBillingList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubCustomers();
      unsubVarieties();
      unsubColdRooms();
      unsubRacks();
      unsubStockIn();
      unsubStockOut();
      unsubBilling();
    };
  }, []);

  // --- Super Robust Helper Functions ---
  const getCustomerName = (id) => {
    if (!id) return 'Unknown';
    const targetId = String(id).trim().toLowerCase();
    
    const found = customers.find(c => 
      String(c.id).trim().toLowerCase() === targetId || 
      (c.displayId && String(c.displayId).trim().toLowerCase() === targetId) || 
      (c.name && String(c.name).trim().toLowerCase() === targetId)
    );
    
    if (found) return found.name;
    return customers.length === 0 ? 'Loading...' : id;
  };

  const getVarietyName = (id) => {
    if (!id) return 'Unknown';
    const targetId = String(id).trim().toLowerCase();
    
    const found = varieties.find(v => 
      String(v.id).trim().toLowerCase() === targetId || 
      (v.displayId && String(v.displayId).trim().toLowerCase() === targetId) || 
      (v.name && String(v.name).trim().toLowerCase() === targetId)
    );
    return found ? found.name : id;
  };

  const getRoomNumber = (id) => {
    if (!id) return 'N/A';
    const targetId = String(id).trim().toLowerCase();
    const found = coldRooms.find(r => String(r.id).trim().toLowerCase() === targetId || String(r.roomNumber).trim().toLowerCase() === targetId);
    return found ? found.roomNumber : id;
  };

  const getRackName = (id) => {
    if (!id) return 'N/A';
    const targetId = String(id).trim().toLowerCase();
    const found = racks.find(rk => String(rk.id).trim().toLowerCase() === targetId || String(rk.rackNumber).trim().toLowerCase() === targetId);
    return found ? found.rackNumber : id;
  };

  // --- Handlers ---
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    if (!custForm.name || !custForm.phone) return alert('Name aur Phone Number zaroori hain!');
    const displayId = `CUST-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await addDoc(collection(db, 'customers'), { displayId, ...custForm });
      setCustForm({ name: '', fatherName: '', phone: '', cnic: '', address: '' });
      setIsCustomerModalOpen(false);
    } catch (err) { console.error(err); }
  };

  const handleEditCustomerClick = (cust) => {
    setSelectedEditId(cust.id);
    setCustForm({ name: cust.name, fatherName: cust.fatherName, phone: cust.phone, cnic: cust.cnic, address: cust.address });
    setIsEditCustomerOpen(true);
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'customers', selectedEditId), custForm);
      setIsEditCustomerOpen(false);
      setCustForm({ name: '', fatherName: '', phone: '', cnic: '', address: '' });
    } catch (err) { console.error(err); }
  };

  const handleDeleteCustomer = async (id, name) => {
    if (window.confirm(`Kya aap ${name} ko delete karna chahte hain?`)) {
      try { await deleteDoc(doc(db, 'customers', id)); } catch (err) { console.error(err); }
    }
  };

  const handleAddVariety = async (e) => {
    e.preventDefault();
    if (!varietyForm.name) return alert('Variety Name zaroori hai!');
    const displayId = `VAR-${Math.floor(100 + Math.random() * 900)}`;
    try {
      await addDoc(collection(db, 'varieties'), { displayId, ...varietyForm });
      setVarietyForm({ name: '', description: '', status: 'Active' });
      setIsVarietyModalOpen(false);
    } catch (err) { console.error(err); }
  };

  const handleEditVarietyClick = (v) => {
    setSelectedEditId(v.id);
    setVarietyForm({ name: v.name, description: v.description, status: v.status });
    setIsEditVarietyOpen(true);
  };

  const handleUpdateVariety = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'varieties', selectedEditId), varietyForm);
      setIsEditVarietyOpen(false);
      setVarietyForm({ name: '', description: '', status: 'Active' });
    } catch (err) { console.error(err); }
  };

  const handleDeleteVariety = async (id, name) => {
    if (window.confirm(`Kya aap ${name} variety delete karna chahte hain?`)) {
      try { await deleteDoc(doc(db, 'varieties', id)); } catch (err) { console.error(err); }
    }
  };

  const handleAddColdRoom = async (e) => {
    e.preventDefault();
    if (!coldRoomForm.roomNumber || !coldRoomForm.capacity) return alert('Room Number aur Capacity zaroori hain!');
    const capNum = parseInt(coldRoomForm.capacity) || 0;
    try {
      await addDoc(collection(db, 'coldRooms'), {
        roomNumber: coldRoomForm.roomNumber,
        capacity: capNum,
        occupiedCapacity: 0,
        availableCapacity: capNum,
        status: coldRoomForm.status
      });
      setColdRoomForm({ roomNumber: '', capacity: '', status: 'Active' });
      setIsColdRoomModalOpen(false);
    } catch (err) { console.error(err); }
  };

  const handleEditColdRoomClick = (room) => {
    setSelectedEditId(room.id);
    setColdRoomForm({ roomNumber: room.roomNumber, capacity: room.capacity, status: room.status });
    setIsEditColdRoomOpen(true);
  };

  const handleUpdateColdRoom = async (e) => {
    e.preventDefault();
    const capNum = parseInt(coldRoomForm.capacity) || 0;
    try {
      const existing = coldRooms.find(r => r.id === selectedEditId);
      const occupied = existing ? existing.occupiedCapacity || 0 : 0;
      await updateDoc(doc(db, 'coldRooms', selectedEditId), {
        roomNumber: coldRoomForm.roomNumber,
        capacity: capNum,
        occupiedCapacity: occupied,
        availableCapacity: capNum - occupied,
        status: coldRoomForm.status
      });
      setIsEditColdRoomOpen(false);
      setColdRoomForm({ roomNumber: '', capacity: '', status: 'Active' });
    } catch (err) { console.error(err); }
  };

  const handleDeleteColdRoom = async (id, roomNum) => {
    if (window.confirm(`Kya aap Room ${roomNum} ko delete karna chahte hain?`)) {
      try { await deleteDoc(doc(db, 'coldRooms', id)); } catch (err) { console.error(err); }
    }
  };

  const handleAddRack = async (e) => {
    e.preventDefault();
    const cap = parseInt(rackForm.capacity) || 0;
    if (!rackForm.roomId || !rackForm.rackNumber || !cap) return alert('Sari fields fill karein!');

    const isDuplicate = racks.some(
      r => r.roomId === rackForm.roomId && 
      r.rackNumber.trim().toLowerCase() === rackForm.rackNumber.trim().toLowerCase()
    );

    if (isDuplicate) return alert(`This Rack "${rackForm.rackNumber}" already exists in the selected room!`);

    try {
      await addDoc(collection(db, 'racks'), {
        roomId: rackForm.roomId,
        rackNumber: rackForm.rackNumber,
        capacity: cap,
        occupiedCapacity: 0,
        availableCapacity: cap,
        status: rackForm.status
      });
      setRackForm({ roomId: '', rackNumber: '', capacity: '', status: 'Active' });
      setIsRackModalOpen(false);
    } catch (err) { console.error(err); }
  };

  const handleEditRackClick = (rack) => {
    setSelectedEditId(rack.id);
    setRackForm({ roomId: rack.roomId, rackNumber: rack.rackNumber, capacity: rack.capacity, status: rack.status });
    setIsEditRackOpen(true);
  };

  const handleUpdateRack = async (e) => {
    e.preventDefault();
    const cap = parseInt(rackForm.capacity) || 0;
    try {
      const existing = racks.find(r => r.id === selectedEditId);
      const occupied = existing ? existing.occupiedCapacity || 0 : 0;
      await updateDoc(doc(db, 'racks', selectedEditId), {
        roomId: rackForm.roomId,
        rackNumber: rackForm.rackNumber,
        capacity: cap,
        occupiedCapacity: occupied,
        availableCapacity: cap - occupied,
        status: rackForm.status
      });
      setIsEditRackOpen(false);
      setRackForm({ roomId: '', rackNumber: '', capacity: '', status: 'Active' });
    } catch (err) { console.error(err); }
  };

  const handleDeleteRack = async (id, rackNum) => {
    if (window.confirm(`Kya aap Rack ${rackNum} delete karna chahte hain?`)) {
      try { await deleteDoc(doc(db, 'racks', id)); } catch (err) { console.error(err); }
    }
  };

  const handleStockInSubmit = async (e) => {
    e.preventDefault();
    const { customerId, varietyId, roomId, rackId, bagsCount, weightPerBag, remarks } = stockInForm;
    const bags = parseInt(bagsCount) || 0;
    const wPerBag = parseFloat(weightPerBag) || 50;
    if (!customerId || !varietyId || !roomId || !rackId || !bags) return alert('Bags count aur fields mandatory hain!');

    const activeRack = racks.find(rk => rk.id === rackId);
    if (!activeRack) return alert('Invalid Rack Selected!');
    if (activeRack.availableCapacity < bags) {
      return alert(`Error: Selected Rack contains only ${activeRack.availableCapacity} space left!`);
    }

    const totalWeight = bags * wPerBag;
    const todayStr = new Date().toISOString().split('T')[0];
    const expDate = new Date();
    expDate.setMonth(expDate.getMonth() + 6);
    const expiryDateStr = expDate.toISOString().split('T')[0];
    
    const lotNumber = String(Math.floor(1 + Math.random() * 100000)); 

    try {
      await addDoc(collection(db, 'stockIn'), {
        lotNumber, 
        customerId,
        varietyId,
        roomId,
        rackId,
        bagsCount: bags,
        currentBags: bags,
        weightPerBag: wPerBag,
        totalWeight,
        entryDate: todayStr,
        expiryDate: expiryDateStr,
        remarks,
        status: "Stored",
        timestamp: new Date().toISOString()
      });

      const newOccupiedRack = (activeRack.occupiedCapacity || 0) + bags;
      await updateDoc(doc(db, 'racks', rackId), {
        occupiedCapacity: newOccupiedRack,
        availableCapacity: activeRack.capacity - newOccupiedRack
      });

      const activeRoom = coldRooms.find(rm => rm.id === roomId);
      if (activeRoom) {
        const newOccupiedRoom = (activeRoom.occupiedCapacity || 0) + bags;
        await updateDoc(doc(db, 'coldRooms', roomId), {
          occupiedCapacity: newOccupiedRoom,
          availableCapacity: activeRoom.capacity - newOccupiedRoom
        });
      }

      alert(`Stock stored successfully! Lot Number: ${lotNumber}`);
      setIsStockInModalOpen(false);
      setStockInForm({ customerId: '', varietyId: '', roomId: '', rackId: '', bagsCount: '', weightPerBag: '50', remarks: '' });
    } catch (err) { console.error(err); }
  };

  const handleStockOutSubmit = async (e) => {
    e.preventDefault();
    const { lotNumber, bagsReleased } = stockOutForm;
    const relBags = parseInt(bagsReleased) || 0;
    if (!lotNumber || !relBags) return alert('Dono fields enter karein!');

    const stockItem = stockInLog.find(s => String(s.lotNumber) === String(lotNumber));
    if (!stockItem) return alert('Invalid Lot Number!');

    if (stockItem.currentBags < relBags) {
      return alert(`Bags count exceeds remaining available bags: Only ${stockItem.currentBags} remaining!`);
    }

    try {
      const remBags = stockItem.currentBags - relBags;
      const totalWeight = relBags * (stockItem.weightPerBag || 50);

      await updateDoc(doc(db, 'stockIn', stockItem.id), {
        currentBags: remBags,
        totalWeight: remBags * (stockItem.weightPerBag || 50)
      });

      await addDoc(collection(db, 'stockOutLogs'), {
        lotNumber,
        customerId: stockItem.customerId,
        totalStoredBags: stockItem.bagsCount,
        bagsReleased: relBags,
        remainingBags: remBags,
        totalWeight,
        releaseDate: new Date().toISOString().split('T')[0]
      });

      const activeRack = racks.find(rk => rk.id === stockItem.rackId);
      if (activeRack) {
        const remOccupied = Math.max(0, (activeRack.occupiedCapacity || 0) - relBags);
        await updateDoc(doc(db, 'racks', stockItem.rackId), {
          occupiedCapacity: remOccupied,
          availableCapacity: activeRack.capacity - remOccupied
        });
      }

      const activeRoom = coldRooms.find(rm => rm.id === stockItem.roomId);
      if (activeRoom) {
        const remOccupiedRoom = Math.max(0, (activeRoom.occupiedCapacity || 0) - relBags);
        await updateDoc(doc(db, 'coldRooms', stockItem.roomId), {
          occupiedCapacity: remOccupiedRoom,
          availableCapacity: activeRoom.capacity - remOccupiedRoom
        });
      }

      const ratePerBag = 10; 
      const entryDateObj = stockItem.entryDate ? new Date(stockItem.entryDate) : new Date();
      const durationDays = Math.ceil((new Date() - entryDateObj) / (1000 * 60 * 60 * 24)) || 1;
      const storageCharges = relBags * durationDays * ratePerBag;

      await addDoc(collection(db, 'billing'), {
        lotNumber,
        customerId: stockItem.customerId,
        totalBags: relBags,
        totalWeight,
        storageDuration: `${durationDays} Days`,
        storageCharges,
        totalAmount: storageCharges,
        paymentStatus: 'Unpaid'
      });

      alert(`Stock released & Billing invoice registered!`);
      setIsStockOutModalOpen(false);
      setStockOutForm({ lotNumber: '', bagsReleased: '' });
    } catch (err) { console.error(err); }
  };

  const handleUpdatePaymentStatus = async (id) => {
    if (window.confirm("Mark as PAID?")) {
      await updateDoc(doc(db, 'billing', id), { paymentStatus: 'Paid' });
    }
  };

  const filterData = (list, keys) => {
    if (!globalSearch) return list;
    return list.filter(item => 
      keys.some(key => {
        const val = item[key];
        if (key === 'customerId') return getCustomerName(val).toLowerCase().includes(globalSearch.toLowerCase());
        if (key === 'varietyId') return getVarietyName(val).toLowerCase().includes(globalSearch.toLowerCase());
        return String(val || '').toLowerCase().includes(globalSearch.toLowerCase());
      })
    );
  };

  const handleLogout = async () => {
    if (window.confirm("Sign out karna chahte hain?")) {
      try { await signOut(auth); } catch (err) { console.error(err); }
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine size={20} /> },
    { id: 'customers', label: 'Customers', icon: <RiUserSharedLine size={20} /> },
    { id: 'varieties', label: 'Potato Varieties', icon: <RiPlantLine size={20} /> },
    { id: 'cold-rooms', label: 'Cold Rooms', icon: <RiBuildingLine size={20} /> },
    { id: 'racks', label: 'Racks', icon: <RiGridLine size={20} /> },
    { id: 'stock-in', label: 'Stock In Logs', icon: <RiInboxArchiveLine size={20} /> },
    { id: 'stock-out', label: 'Stock Out Logs', icon: <RiInboxUnarchiveLine size={20} /> },
    { id: 'search-stock', label: 'Search Stock', icon: <RiSearchLine size={20} /> },
    { id: 'billing', label: 'Billing & Invoices', icon: <RiBillLine size={20} /> }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        const totalCapacity = coldRooms.reduce((acc, curr) => acc + (Number(curr.capacity) || 0), 0);
        const totalOccupied = coldRooms.reduce((acc, curr) => acc + (Number(curr.occupiedCapacity) || 0), 0);
        const totalWeightStored = stockInLog.reduce((acc, curr) => acc + (Number(curr.currentBags) * (Number(curr.weightPerBag) || 50)), 0);
        
        const occupiedPercent = totalCapacity > 0 ? Math.min(100, (totalOccupied / totalCapacity) * 100) : 0;
        const freePercent = 100 - occupiedPercent;

        return (
          <div className="space-y-8 no-print">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm font-medium">Total Customers</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">{customers.length}</h3>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm font-medium">Total Potato Bags</p>
                <h3 className="text-3xl font-bold text-indigo-600 mt-2">
                  {stockInLog.reduce((acc, curr) => acc + (Number(curr.currentBags) || 0), 0)}
                </h3>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm font-medium">Total Weight</p>
                <h3 className="text-3xl font-bold text-emerald-600 mt-2">{totalWeightStored} kg</h3>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <p className="text-slate-500 text-sm font-medium">Total Racks</p>
                <h3 className="text-3xl font-bold text-rose-600 mt-2">{racks.length} Rows</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-slate-800 text-lg">Capacity Monitoring Bar</h4>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-md">Limit: {totalCapacity} bags</span>
                </div>
                <div className="h-48 bg-slate-50 rounded-xl flex items-end justify-center gap-12 p-6">
                  <div className="flex flex-col items-center h-full justify-end w-16">
                    <div className="w-full bg-indigo-500 rounded-t-lg min-h-[4px]" style={{ height: `${occupiedPercent}%` }}></div>
                    <span className="text-[10px] font-bold text-slate-500 mt-2">Occupied</span>
                  </div>
                  <div className="flex flex-col items-center h-full justify-end w-16">
                    <div className="w-full bg-emerald-500 rounded-t-lg min-h-[4px]" style={{ height: `${freePercent}%` }}></div>
                    <span className="text-[10px] font-bold text-slate-500 mt-2">Available</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h4 className="font-bold text-slate-800 text-lg mb-4">⚡ Recent Stock Operations</h4>
                <div className="space-y-4 text-sm text-slate-600 overflow-y-auto max-h-[190px]">
                  {stockInLog.slice(0, 3).map((op) => (
                    <div key={op.id} className="border-l-2 border-blue-500 pl-3">
                      <p className="text-slate-800 font-medium">Stock In: {op.bagsCount} bags ({getVarietyName(op.varietyId)})</p>
                      <span className="text-xs text-slate-400">Customer: {getCustomerName(op.customerId)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'customers':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 no-print">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-800 text-xl">Customers Directory</h3>
              <button onClick={() => { setCustForm({ name: '', fatherName: '', phone: '', cnic: '', address: '' }); setIsCustomerModalOpen(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"><RiUserAddLine /> Add Customer</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                    <th className="p-4">Customer ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Father Name</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">CNIC</th>
                    <th className="p-4">Address</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filterData(customers, ['name', 'displayId', 'phone', 'cnic']).map((cust) => (
                    <tr key={cust.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono text-blue-600 font-bold">{cust.displayId}</td>
                      <td className="p-4 font-bold text-slate-800">{cust.name}</td>
                      <td className="p-4">{cust.fatherName}</td>
                      <td className="p-4">{cust.phone}</td>
                      <td className="p-4 font-mono">{cust.cnic}</td>
                      <td className="p-4">{cust.address || 'N/A'}</td>
                      <td className="p-4 flex gap-3 text-lg">
                        <button onClick={() => handleEditCustomerClick(cust)} className="text-blue-600 hover:text-blue-800"><RiEdit2Line /></button>
                        <button onClick={() => handleDeleteCustomer(cust.id, cust.name)} className="text-rose-600 hover:text-rose-800"><RiDeleteBin6Line /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'varieties':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 no-print">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-800 text-xl">Potato Varieties Management</h3>
              <button onClick={() => { setVarietyForm({ name: '', description: '', status: 'Active' }); setIsVarietyModalOpen(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"><RiPlayListAddLine /> Add Variety</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                    <th className="p-4">ID</th>
                    <th className="p-4">Variety Name</th>
                    <th className="p-4">Description</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filterData(varieties, ['name', 'displayId']).map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono text-blue-600">{v.displayId}</td>
                      <td className="p-4 font-bold text-slate-800">{v.name}</td>
                      <td className="p-4 text-slate-500">{v.description}</td>
                      <td className="p-4"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${v.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{v.status}</span></td>
                      <td className="p-4 flex gap-3 text-lg">
                        <button onClick={() => handleEditVarietyClick(v)} className="text-blue-600 hover:text-blue-800"><RiEdit2Line /></button>
                        <button onClick={() => handleDeleteVariety(v.id, v.name)} className="text-rose-600 hover:text-rose-800"><RiDeleteBin6Line /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'cold-rooms':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 no-print">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-800 text-xl">Cold Rooms</h3>
              <button onClick={() => { setColdRoomForm({ roomNumber: '', capacity: '', status: 'Active' }); setIsColdRoomModalOpen(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"><RiAddBoxLine size={18} /> Add Cold Room</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                    <th className="p-4">Room Number</th>
                    <th className="p-4">Capacity</th>
                    <th className="p-4">Occupied Capacity</th>
                    <th className="p-4">Available Capacity</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filterData(coldRooms, ['roomNumber']).map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-slate-800">{room.roomNumber}</td>
                      <td className="p-4 font-mono">{room.capacity} Bags</td>
                      <td className="p-4 font-mono text-amber-600">{room.occupiedCapacity || 0} Bags</td>
                      <td className="p-4 font-mono text-emerald-600">{room.availableCapacity ?? room.capacity} Bags</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          room.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>{room.status}</span>
                      </td>
                      <td className="p-4 flex gap-3 text-lg">
                        <button onClick={() => handleEditColdRoomClick(room)} className="text-blue-600 hover:text-blue-800"><RiEdit2Line /></button>
                        <button onClick={() => handleDeleteColdRoom(room.id, room.roomNumber)} className="text-rose-600 hover:text-rose-800"><RiDeleteBin6Line /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'racks':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 no-print">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-800 text-xl">Racks Management</h3>
              <button onClick={() => { setRackForm({ roomId: '', rackNumber: '', capacity: '', status: 'Active' }); setIsRackModalOpen(true); }} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"><RiGridLine size={18} /> Add New Rack</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                    <th className="p-4">Rack Code</th>
                    <th className="p-4">Cold Room</th>
                    <th className="p-4">Total Space</th>
                    <th className="p-4">Occupied space</th>
                    <th className="p-4">Available space</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filterData(racks, ['rackNumber']).map((rk) => (
                    <tr key={rk.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-bold text-slate-800">{rk.rackNumber}</td>
                      <td className="p-4">{getRoomNumber(rk.roomId)}</td>
                      <td className="p-4 font-mono">{rk.capacity} Bags</td>
                      <td className="p-4 font-mono text-amber-600">{rk.occupiedCapacity || 0} Bags</td>
                      <td className="p-4 font-mono text-emerald-600">{rk.availableCapacity ?? rk.capacity} Bags</td>
                      <td className="p-4"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${rk.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{rk.status}</span></td>
                      <td className="p-4 flex gap-3 text-lg">
                        <button onClick={() => handleEditRackClick(rk)} className="text-blue-600 hover:text-blue-800"><RiEdit2Line /></button>
                        <button onClick={() => handleDeleteRack(rk.id, rk.rackNumber)} className="text-rose-600 hover:text-rose-800"><RiDeleteBin6Line /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'stock-in':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 no-print">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-800 text-xl">Stock In Ledger</h3>
              <button onClick={() => { 
                setStockInForm({ customerId: '', varietyId: '', roomId: '', rackId: '', bagsCount: '', weightPerBag: '50', remarks: '' }); 
                setIsStockInModalOpen(true); 
              }} className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2">
                <RiInboxArchiveLine /> Register Stock In
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                    <th className="p-4">Lot #</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Variety</th>
                    <th className="p-4">Room & Rack</th>
                    <th className="p-4">Stored Bags</th>
                    <th className="p-4">Weight/Bag</th>
                    <th className="p-4">Date Stored</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filterData(stockInLog, ['lotNumber', 'customerId', 'varietyId']).map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-indigo-600">{st.lotNumber}</td>
                      <td className="p-4 font-semibold text-slate-800">{getCustomerName(st.customerId)}</td>
                      <td className="p-4">{getVarietyName(st.varietyId)}</td>
                      <td className="p-4">Room {getRoomNumber(st.roomId)} / Rack {getRackName(st.rackId)}</td>
                      <td className="p-4 font-mono font-bold">{st.currentBags} / {st.bagsCount}</td>
                      <td className="p-4">{st.weightPerBag} kg</td>
                      <td className="p-4">{st.entryDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'stock-out':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 no-print">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-slate-800 text-xl">Stock Out Operations</h3>
              <button onClick={() => {
                setStockOutForm({ lotNumber: '', bagsReleased: '' });
                setIsStockOutModalOpen(true);
              }} className="bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2">
                <RiInboxUnarchiveLine /> Release Stock
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                    <th className="p-4">Lot #</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Bags Released</th>
                    <th className="p-4">Bags Remaining</th>
                    <th className="p-4">Release Weight</th>
                    <th className="p-4">Release Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filterData(stockOutLogs, ['lotNumber', 'customerId']).map((so) => (
                    <tr key={so.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono text-rose-600 font-bold">{so.lotNumber}</td>
                      <td className="p-4 font-semibold">{getCustomerName(so.customerId)}</td>
                      <td className="p-4 font-mono text-rose-600 font-bold">-{so.bagsReleased} Bags</td>
                      <td className="p-4 font-mono">{so.remainingBags} Bags</td>
                      <td className="p-4">{so.totalWeight} kg</td>
                      <td className="p-4">{so.releaseDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'search-stock':
        const filteredSearch = stockInLog.filter(item => {
          const matchLot = searchFilter.lotNumber ? String(item.lotNumber).toLowerCase().includes(searchFilter.lotNumber.toLowerCase()) : true;
          const matchCust = searchFilter.customerName ? getCustomerName(item.customerId).toLowerCase().includes(searchFilter.customerName.toLowerCase()) : true;
          return matchLot && matchCust;
        });

        return (
          <div className="space-y-6 no-print">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="font-bold text-slate-800 text-lg mb-4">🔍 Realtime Inventory LookUp</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  type="text" 
                  placeholder="Lot Number Search..." 
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-indigo-500"
                  value={searchFilter.lotNumber} 
                  onChange={(e) => setSearchFilter({ ...searchFilter, lotNumber: e.target.value })} 
                />
                <input 
                  type="text" 
                  placeholder="Customer Name Search..." 
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-indigo-500"
                  value={searchFilter.customerName} 
                  onChange={(e) => setSearchFilter({ ...searchFilter, customerName: e.target.value })} 
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                      <th className="p-4">Lot Number</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Variety</th>
                      <th className="p-4">Room & Rack</th>
                      <th className="p-4">Current Stored Bags</th>
                      <th className="p-4">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                    {filteredSearch.map((st) => (
                      <tr key={st.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-mono font-bold text-indigo-600">{st.lotNumber}</td>
                        <td className="p-4 font-semibold text-slate-800">{getCustomerName(st.customerId)}</td>
                        <td className="p-4">{getVarietyName(st.varietyId)}</td>
                        <td className="p-4">Room {getRoomNumber(st.roomId)} / Rack {getRackName(st.rackId)}</td>
                        <td className="p-4 font-mono font-bold text-emerald-600">{st.currentBags} Bags</td>
                        <td className="p-4 text-xs text-slate-400">{st.remarks || 'No Remarks'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'billing':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 no-print">
            <h3 className="font-bold text-slate-800 text-xl mb-6">Billing Records & Invoices</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 text-xs border-b border-slate-100">
                    <th className="p-4">Lot #</th>
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Released Bags</th>
                    <th className="p-4">Days Stored</th>
                    <th className="p-4">Total Amount</th>
                    <th className="p-4">Payment Status</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                  {filterData(billingList, ['lotNumber', 'customerId']).map((bill) => (
                    <tr key={bill.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold">{bill.lotNumber}</td>
                      <td className="p-4 font-semibold">{getCustomerName(bill.customerId)}</td>
                      <td className="p-4">{bill.totalBags} Bags</td>
                      <td className="p-4">{bill.storageDuration}</td>
                      <td className="p-4 font-bold text-slate-800">PKR {bill.totalAmount}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          bill.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>{bill.paymentStatus}</span>
                      </td>
                      <td className="p-4 flex gap-4">
                        {bill.paymentStatus !== 'Paid' && (
                          <button 
                            onClick={() => handleUpdatePaymentStatus(bill.id)} 
                            className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs px-2.5 py-1 rounded-md font-semibold transition"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button onClick={() => {
                          const w = window.open("", "_blank");
                          w.document.write(`
                            <html>
                              <head>
                                <title>Invoice - ${bill.lotNumber}</title>
                                <style>
                                  body { font-family: sans-serif; padding: 40px; color: #333; }
                                  .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 30px; }
                                  .row { display: flex; justify-content: space-between; margin-bottom: 10px; }
                                  .total { font-size: 1.2em; font-weight: bold; border-top: 1px solid #ccc; padding-top: 10px; margin-top: 20px; }
                                </style>
                              </head>
                              <body>
                                <div class="header">
                                  <h2>${companyProfile.companyName}</h2>
                                  <p>${companyProfile.address} | Phone: ${companyProfile.phone}</p>
                                </div>
                                <h3>Storage Invoice (Lot: ${bill.lotNumber})</h3>
                                <div class="row"><span>Customer Name:</span> <strong>${getCustomerName(bill.customerId)}</strong></div>
                                <div class="row"><span>Total Released Bags:</span> <span>${bill.totalBags} Bags</span></div>
                                <div class="row"><span>Storage Duration:</span> <span>${bill.storageDuration}</span></div>
                                <div class="row"><span>Weight Handled:</span> <span>${bill.totalWeight} kg</span></div>
                                <div class="row total"><span>Total Amount:</span> <span>PKR ${bill.totalAmount}</span></div>
                                <div class="row"><span>Status:</span> <strong>${bill.paymentStatus}</strong></div>
                                <script>window.print();</script>
                              </body>
                            </html>
                          `);
                          w.document.close();
                        }} className="text-slate-600 hover:text-indigo-600 text-lg" title="Print Invoice"><RiPrinterLine /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return <div>Invalid Page</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-slate-900 text-slate-400 flex flex-col justify-between p-4 z-10 no-print">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-bold text-xl">P</div>
            <div>
              <h2 className="text-white text-sm font-bold leading-none">{companyProfile.companyName}</h2>
              <span className="text-[10px] text-slate-500">Inventory Dashboard</span>
            </div>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === item.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                    : 'hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <button 
          onClick={handleLogout} 
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-slate-800 hover:text-red-400 transition-all text-slate-500"
        >
          <RiLogoutBoxRLine size={20} />
          Logout System
        </button>
      </aside>

      {/* --- MAIN PAGE --- */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TOP BAR */}
        <header className="bg-white border-b border-slate-100 p-4 flex justify-between items-center z-10 no-print">
          <div className="relative w-80">
            <RiSearchLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search across collections..." 
              value={globalSearch} 
              onChange={(e) => setGlobalSearch(e.target.value)} 
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-400">Signed In As</p>
              <p className="text-sm font-bold text-slate-800">{auth.currentUser?.email || 'Admin'}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"><RiUser3Line size={20} /></div>
          </div>
        </header>

        {/* CONTAINER WORKPLACE */}
        <main className="flex-1 overflow-y-auto p-8">
          {renderContent()}
        </main>
      </div>

      {/* ========================================================= */}
      {/* ======================= MODALS JSX ====================== */}
      {/* ========================================================= */}

      {/* 1. ADD CUSTOMER MODAL */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Add New Customer</h3>
              <button onClick={() => setIsCustomerModalOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Customer Full Name *</label>
                <input required type="text" placeholder="e.g. Muhammad Ali" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Father's Name</label>
                <input type="text" placeholder="e.g. Muhammad Yousaf" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.fatherName} onChange={(e) => setCustForm({ ...custForm, fatherName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Phone Number *</label>
                <input required type="text" placeholder="e.g. 03001234567" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">CNIC Number</label>
                <input type="text" placeholder="e.g. 35201-1234567-1" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.cnic} onChange={(e) => setCustForm({ ...custForm, cnic: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Permanent Address</label>
                <textarea rows="2" placeholder="Sahiwal, Punjab" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })}></textarea>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsCustomerModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. EDIT CUSTOMER MODAL */}
      {isEditCustomerOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Edit Customer</h3>
              <button onClick={() => setIsEditCustomerOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleUpdateCustomer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Customer Full Name *</label>
                <input required type="text" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.name} onChange={(e) => setCustForm({ ...custForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Father's Name</label>
                <input type="text" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.fatherName} onChange={(e) => setCustForm({ ...custForm, fatherName: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Phone Number *</label>
                <input required type="text" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.phone} onChange={(e) => setCustForm({ ...custForm, phone: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">CNIC Number</label>
                <input type="text" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.cnic} onChange={(e) => setCustForm({ ...custForm, cnic: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Address</label>
                <textarea rows="2" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={custForm.address} onChange={(e) => setCustForm({ ...custForm, address: e.target.value })}></textarea>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsEditCustomerOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Update Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. ADD POTATO VARIETY MODAL */}
      {isVarietyModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Add New Variety</h3>
              <button onClick={() => setIsVarietyModalOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleAddVariety} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Variety Name *</label>
                <input required type="text" placeholder="e.g. Lady Rosetta / Asterix" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={varietyForm.name} onChange={(e) => setVarietyForm({ ...varietyForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Description</label>
                <textarea rows="2" placeholder="e.g. Quality Red skin potato ideal for chips" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={varietyForm.description} onChange={(e) => setVarietyForm({ ...varietyForm, description: e.target.value })}></textarea>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                <select className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={varietyForm.status} onChange={(e) => setVarietyForm({ ...varietyForm, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsVarietyModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Save Variety</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. EDIT POTATO VARIETY MODAL */}
      {isEditVarietyOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Edit Variety</h3>
              <button onClick={() => setIsEditVarietyOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleUpdateVariety} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Variety Name *</label>
                <input required type="text" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={varietyForm.name} onChange={(e) => setVarietyForm({ ...varietyForm, name: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Description</label>
                <textarea rows="2" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={varietyForm.description} onChange={(e) => setVarietyForm({ ...varietyForm, description: e.target.value })}></textarea>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                <select className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={varietyForm.status} onChange={(e) => setVarietyForm({ ...varietyForm, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsEditVarietyOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Update Variety</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. ADD COLD ROOM MODAL */}
      {isColdRoomModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Add Cold Room</h3>
              <button onClick={() => setIsColdRoomModalOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleAddColdRoom} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Room Number / ID *</label>
                <input required type="text" placeholder="e.g. Room-01" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={coldRoomForm.roomNumber} onChange={(e) => setColdRoomForm({ ...coldRoomForm, roomNumber: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Total Capacity (Bags) *</label>
                <input required type="number" placeholder="e.g. 5000" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={coldRoomForm.capacity} onChange={(e) => setColdRoomForm({ ...coldRoomForm, capacity: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                <select className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={coldRoomForm.status} onChange={(e) => setColdRoomForm({ ...coldRoomForm, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsColdRoomModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Save Cold Room</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. EDIT COLD ROOM MODAL */}
      {isEditColdRoomOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Edit Cold Room</h3>
              <button onClick={() => setIsEditColdRoomOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleUpdateColdRoom} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Room Number / ID *</label>
                <input required type="text" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={coldRoomForm.roomNumber} onChange={(e) => setColdRoomForm({ ...coldRoomForm, roomNumber: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Total Capacity (Bags) *</label>
                <input required type="number" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={coldRoomForm.capacity} onChange={(e) => setColdRoomForm({ ...coldRoomForm, capacity: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                <select className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={coldRoomForm.status} onChange={(e) => setColdRoomForm({ ...coldRoomForm, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsEditColdRoomOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Update Cold Room</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. ADD RACK MODAL */}
      {isRackModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Add New Rack</h3>
              <button onClick={() => setIsRackModalOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleAddRack} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Select Cold Room *</label>
                <select required className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.roomId} onChange={(e) => setRackForm({ ...rackForm, roomId: e.target.value })}>
                  <option value="">-- Choose Cold Room --</option>
                  {coldRooms.map(r => (
                    <option key={r.id} value={r.id}>{r.roomNumber}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Rack Code/Number *</label>
                <input required type="text" placeholder="e.g. Rack-A" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.rackNumber} onChange={(e) => setRackForm({ ...rackForm, rackNumber: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Rack Capacity (Bags) *</label>
                <input required type="number" placeholder="e.g. 500" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.capacity} onChange={(e) => setRackForm({ ...rackForm, capacity: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                <select className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.status} onChange={(e) => setRackForm({ ...rackForm, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsRackModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Save Rack</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. EDIT RACK MODAL */}
      {isEditRackOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Edit Rack</h3>
              <button onClick={() => setIsEditRackOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleUpdateRack} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Cold Room ID *</label>
                <select required className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.roomId} onChange={(e) => setRackForm({ ...rackForm, roomId: e.target.value })}>
                  <option value="">-- Choose Cold Room --</option>
                  {coldRooms.map(r => (
                    <option key={r.id} value={r.id}>{r.roomNumber}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Rack Code/Number *</label>
                <input required type="text" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.rackNumber} onChange={(e) => setRackForm({ ...rackForm, rackNumber: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Capacity *</label>
                <input required type="number" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.capacity} onChange={(e) => setRackForm({ ...rackForm, capacity: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Status</label>
                <select className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={rackForm.status} onChange={(e) => setRackForm({ ...rackForm, status: e.target.value })}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsEditRackOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl">Update Rack</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 9. REGISTER STOCK IN MODAL */}
      {isStockInModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Stock In Registration</h3>
              <button onClick={() => setIsStockInModalOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleStockInSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Select Customer *</label>
                <select required className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockInForm.customerId} onChange={(e) => setStockInForm({ ...stockInForm, customerId: e.target.value })}>
                  <option value="">-- Select Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.displayId})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Variety *</label>
                  <select required className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockInForm.varietyId} onChange={(e) => setStockInForm({ ...stockInForm, varietyId: e.target.value })}>
                    <option value="">-- Select --</option>
                    {varieties.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Cold Room *</label>
                  <select required className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockInForm.roomId} onChange={(e) => {
                    setStockInForm({ ...stockInForm, roomId: e.target.value, rackId: '' });
                  }}>
                    <option value="">-- Room --</option>
                    {coldRooms.map(r => (
                      <option key={r.id} value={r.id}>{r.roomNumber}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Select Rack Space *</label>
                <select required className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockInForm.rackId} onChange={(e) => setStockInForm({ ...stockInForm, rackId: e.target.value })} disabled={!stockInForm.roomId}>
                  <option value="">-- Select Rack --</option>
                  {racks.filter(rk => rk.roomId === stockInForm.roomId).map(rk => (
                    <option key={rk.id} value={rk.id}>{rk.rackNumber} (Avail: {rk.availableCapacity} Bags)</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Bags Count *</label>
                  <input required type="number" placeholder="e.g. 100" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockInForm.bagsCount} onChange={(e) => setStockInForm({ ...stockInForm, bagsCount: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Weight Per Bag (kg) *</label>
                  <input required type="number" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockInForm.weightPerBag} onChange={(e) => setStockInForm({ ...stockInForm, weightPerBag: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Remarks / Note</label>
                <input type="text" placeholder="Special requirements..." className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockInForm.remarks} onChange={(e) => setStockInForm({ ...stockInForm, remarks: e.target.value })} />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsStockInModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl">Register Store</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. RELEASE STOCK (STOCK OUT) MODAL */}
      {isStockOutModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-lg">Stock Release Operations</h3>
              <button onClick={() => setIsStockOutModalOpen(false)} className="text-slate-400 hover:text-slate-600"><RiCloseLine size={24} /></button>
            </div>
            <form onSubmit={handleStockOutSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Select Lot Number *</label>
                <select required className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockOutForm.lotNumber} onChange={(e) => setStockOutForm({ ...stockOutForm, lotNumber: e.target.value })}>
                  <option value="">-- Select Active Lot --</option>
                  {stockInLog.filter(s => s.currentBags > 0).map(s => (
                    <option key={s.id} value={s.lotNumber}>Lot: {s.lotNumber} ({getCustomerName(s.customerId)}) - {s.currentBags} Bags</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">Bags to Release *</label>
                <input required type="number" placeholder="e.g. 50" className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-blue-500" value={stockOutForm.bagsReleased} onChange={(e) => setStockOutForm({ ...stockOutForm, bagsReleased: e.target.value })} />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setIsStockOutModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl">Release & Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MainDashboard;