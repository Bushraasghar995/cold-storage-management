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
  RiPrinterLine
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

  // --- Bulletproof Helper Functions ---
  const getCustomerName = (id) => {
    if (!id) return 'Unknown';
    // Match against Firestore doc ID, displayId, or direct name comparison
    const found = customers.find(c => 
      String(c.id) === String(id) || 
      String(c.displayId) === String(id) || 
      String(c.name).toLowerCase() === String(id).toLowerCase()
    );
    return found ? found.name : id; // Agar match na mile toh database mein saved raw value hi return kar do taake empty ya "Unknown" na ho
  };

  const getVarietyName = (id) => {
    if (!id) return 'Unknown';
    const found = varieties.find(v => String(v.id) === String(id) || String(v.displayId) === String(id) || String(v.name).toLowerCase() === String(id).toLowerCase());
    return found ? found.name : id;
  };

  const getRoomNumber = (id) => {
    const found = coldRooms.find(r => String(r.id) === String(id) || String(r.roomNumber) === String(id));
    return found ? found.roomNumber : id;
  };

  const getRackName = (id) => {
    const found = racks.find(rk => String(rk.id) === String(id) || String(rk.rackNumber) === String(id));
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
    { id: 'stock-in', label: 'Stock In', icon: <RiInboxArchiveLine size={20} /> },
    { id: 'stock-out', label: 'Stock Out', icon: <RiInboxUnarchiveLine size={20} /> },
    { id: 'search-stock', label: 'Search Stock', icon: <RiSearchLine size={20} /> },
    { id: 'billing', label: 'Billing', icon: <RiBillLine size={20} /> },
    { id: 'reports', label: 'Reports', icon: <RiFileChartLine size={20} /> }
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
                    <th className="p-4">Rack Code/Number</th>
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
                      <td className="p-4 font-semibold text-indigo-600">Room {getRoomNumber(rk.roomId)}</td>
                      <td className="p-4 font-mono">{rk.capacity} Bags</td>
                      <td className="p-4 font-mono text-amber-600">{rk.occupiedCapacity || 0} Bags</td>
                      <td className="p-4 font-mono text-emerald-600">{rk.availableCapacity ?? rk.capacity} Bags</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${rk.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{rk.status}</span>
                      </td>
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
          <div className="bg-white rounded-2xl border p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl">Stock In Ledger</h3>
              <button onClick={() => setIsStockInModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm flex items-center gap-2">
                <RiInboxArchiveLine /> Add Stock Entry
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b">
                    <th className="p-4">Lot Number</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Potato Variety</th>
                    <th className="p-4">Bags Stored (Remaining)</th>
                    <th className="p-4">Total Weight</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Entry Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stockInLog.map((s) => (
                    <tr key={s.id} className="border-b text-sm hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-slate-800">{s.lotNumber || "N/A"}</td>
                      <td className="p-4 font-bold text-slate-700">{getCustomerName(s.customerId)}</td>
                      <td className="p-4 text-slate-600">{getVarietyName(s.varietyId)}</td>
                      <td className="p-4 font-medium text-slate-800">{s.bagsCount} ({s.currentBags})</td>
                      <td className="p-4 font-mono text-slate-600">{s.totalWeight || 0} kg</td>
                      <td className="p-4 text-amber-600 font-semibold">{s.status || "Stored"}</td>
                      <td className="p-4 text-slate-500">{s.entryDate || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'stock-out':
        return (
          <div className="bg-white rounded-2xl border p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl">Stock Out Logs</h3>
              <button onClick={() => setIsStockOutModalOpen(true)} className="bg-rose-600 text-white px-4 py-2 rounded-xl text-sm flex items-center gap-2">
                <RiInboxUnarchiveLine /> Release Stock Bags
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-b">
                    <th className="p-4">Lot Number</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Bags Released</th>
                    <th className="p-4">Remaining Bags</th>
                    <th className="p-4">Released Weight</th>
                    <th className="p-4">Release Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stockOutLogs.map((log) => (
                    <tr key={log.id} className="border-b text-sm hover:bg-slate-50/50">
                      <td className="p-4 font-mono font-bold text-slate-800">{log.lotNumber || "N/A"}</td>
                      <td className="p-4 font-bold text-slate-700">{getCustomerName(log.customerId)}</td>
                      <td className="p-4 text-rose-600 font-semibold">-{log.bagsReleased} Bags</td>
                      <td className="p-4 text-slate-600">{log.remainingBags} Left</td>
                      <td className="p-4 font-mono text-slate-600">{log.totalWeight || 0} kg</td>
                      <td className="p-4 text-slate-500">{log.releaseDate || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'search-stock':
        return (
          <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-6">
            <h3 className="font-bold text-xl">Search Stock Ledger</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input 
                type="text" 
                placeholder="Search Lot Number..." 
                className="border p-2 rounded-xl text-sm outline-none"
                value={searchFilter.lotNumber}
                onChange={(e) => setSearchFilter({...searchFilter, lotNumber: e.target.value})}
              />
              <input 
                type="text" 
                placeholder="Customer Name..." 
                className="border p-2 rounded-xl text-sm outline-none"
                value={searchFilter.customerName}
                onChange={(e) => setSearchFilter({...searchFilter, customerName: e.target.value})}
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b text-slate-500">
                    <th className="p-3">Lot Number</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Potato Variety</th>
                    <th className="p-3">Remaining Bags</th>
                    <th className="p-3">Room / Rack</th>
                  </tr>
                </thead>
                <tbody>
                  {stockInLog
                    .filter(s => {
                      const matchLot = searchFilter.lotNumber ? String(s.lotNumber).includes(searchFilter.lotNumber) : true;
                      const matchCust = searchFilter.customerName ? getCustomerName(s.customerId).toLowerCase().includes(searchFilter.customerName.toLowerCase()) : true;
                      return matchLot && matchCust;
                    })
                    .map(s => (
                      <tr key={s.id} className="border-b">
                        <td className="p-3 font-bold">{s.lotNumber}</td>
                        <td className="p-3 font-semibold">{getCustomerName(s.customerId)}</td>
                        <td className="p-3">{getVarietyName(s.varietyId)}</td>
                        <td className="p-3">{s.currentBags}</td>
                        <td className="p-3">Room {getRoomNumber(s.roomId)} / Rack {getRackName(s.rackId)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'billing':
        return (
          <div className="bg-white rounded-2xl border p-6 shadow-sm space-y-6">
            <h3 className="font-bold text-xl">Billing & Invoices</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b text-slate-500">
                    <th className="p-3">Lot Number</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {billingList.map(b => (
                    <tr key={b.id} className="border-b">
                      <td className="p-3 font-mono">{b.lotNumber}</td>
                      <td className="p-3 font-semibold">{getCustomerName(b.customerId)}</td>
                      <td className="p-3">{b.storageDuration}</td>
                      <td className="p-3 font-bold text-slate-800">Rs. {b.totalAmount}</td>
                      <td className="p-3">
                        <button 
                          onClick={() => b.paymentStatus === 'Unpaid' && handleUpdatePaymentStatus(b.id)}
                          className={`px-3 py-1 rounded-full text-xs font-bold ${b.paymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}
                        >
                          {b.paymentStatus}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border p-6 shadow-sm flex justify-between items-center no-print">
              <div>
                <h3 className="font-bold text-xl text-slate-800">Management Reports</h3>
                <p className="text-sm text-slate-400">Print clean official summaries & logs directly</p>
              </div>
              <button onClick={() => window.print()} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm">
                <RiPrinterLine size={18} /> Print System Report
              </button>
            </div>

            <div className="bg-white rounded-2xl border p-8 shadow-sm space-y-8 printable-report">
              <div className="text-center border-b pb-6">
                <h2 className="text-2xl font-bold text-slate-900">{companyProfile.companyName}</h2>
                <p className="text-sm text-slate-500">{companyProfile.address} | Tel: {companyProfile.phone}</p>
                <span className="inline-block text-xs uppercase font-bold tracking-widest bg-slate-100 text-slate-700 px-3 py-1 rounded-md mt-2">Inventory Log Sheet</span>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="border p-4 rounded-xl bg-slate-50/50">
                  <p className="text-xs font-bold text-slate-400 uppercase">Active Lots</p>
                  <p className="text-xl font-bold text-slate-800 mt-1">{stockInLog.length}</p>
                </div>
                <div className="border p-4 rounded-xl bg-slate-50/50">
                  <p className="text-xs font-bold text-slate-400 uppercase">Total Stored Bags</p>
                  <p className="text-xl font-bold text-indigo-600 mt-1">{stockInLog.reduce((acc, curr) => acc + (Number(curr.currentBags) || 0), 0)} Bags</p>
                </div>
                <div className="border p-4 rounded-xl bg-slate-50/50">
                  <p className="text-xs font-bold text-slate-400 uppercase">Total Outstanding Billing</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1">Rs. {billingList.filter(b => b.paymentStatus === 'Unpaid').reduce((acc, curr) => acc + (Number(curr.totalAmount) || 0), 0)}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 border-b pb-2 text-sm uppercase tracking-wider">Current Active Stock</h4>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b text-slate-500 font-bold">
                      <th className="p-2">Lot No</th>
                      <th className="p-2">Customer Name</th>
                      <th className="p-2">Variety</th>
                      <th className="p-2">Remaining Bags</th>
                      <th className="p-2">Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stockInLog.map(s => (
                      <tr key={s.id} className="border-b">
                        <td className="p-2 font-mono font-bold">{s.lotNumber}</td>
                        <td className="p-2 font-semibold">{getCustomerName(s.customerId)}</td>
                        <td className="p-2">{getVarietyName(s.varietyId)}</td>
                        <td className="p-2">{s.currentBags} / {s.bagsCount}</td>
                        <td className="p-2">Room {getRoomNumber(s.roomId)} - Rk {getRackName(s.rackId)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="p-6">Tab under development.</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 antialiased font-sans">
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between p-4 no-print shrink-0">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">CS</div>
            <span className="font-bold text-white text-lg tracking-wide">ColdStorage MS</span>
          </div>
          <nav className="space-y-1 overflow-y-auto max-h-[75vh] pr-1">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id ? 'bg-blue-600 text-white font-semibold' : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 text-rose-400 hover:text-rose-300 rounded-xl text-sm font-medium hover:bg-slate-800/50 transition-all">
          <RiLogoutBoxRLine size={20} /> Sign Out
        </button>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 no-print shrink-0">
          <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border w-96">
            <RiSearchLine className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Quick search across everything..." 
              className="bg-transparent border-none outline-none text-sm w-full"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-bold text-slate-800">Admin</p>
              <p className="text-xs text-slate-400">Manage Core Operations</p>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600 border"><RiUser3Line size={20} /></div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          {renderContent()}
        </div>
      </main>

      {/* RACKS MODAL POPUP */}
      {isRackModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleAddRack} className="bg-white rounded-2xl border p-6 shadow-xl w-full max-w-md space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Add New Rack</h3>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Select Cold Room</label>
              <select 
                required
                className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={rackForm.roomId}
                onChange={(e) => setRackForm({ ...rackForm, roomId: e.target.value })}
              >
                <option value="">-- Choose Room --</option>
                {coldRooms.map(rm => (
                  <option key={rm.id} value={rm.id}>Room {rm.roomNumber}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Rack Number/Code</label>
              <input 
                type="text" required placeholder="e.g. Rack A1" 
                className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={rackForm.rackNumber}
                onChange={(e) => setRackForm({ ...rackForm, rackNumber: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Capacity (In Bags)</label>
              <input 
                type="number" required placeholder="e.g. 500" 
                className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={rackForm.capacity}
                onChange={(e) => setRackForm({ ...rackForm, capacity: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIsRackModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-500">Cancel</button>
              <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-semibold">Save Rack</button>
            </div>
          </form>
        </div>
      )}

      {/* STOCK IN ENTRY MODAL POPUP */}
      {isStockInModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleStockInSubmit} className="bg-white rounded-2xl border p-6 shadow-xl w-full max-w-md space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Add Stock Entry</h3>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Select Customer</label>
              <select 
                required className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={stockInForm.customerId}
                onChange={(e) => setStockInForm({ ...stockInForm, customerId: e.target.value })}
              >
                <option value="">-- Choose Customer --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.displayId})</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Potato Variety</label>
              <select 
                required className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={stockInForm.varietyId}
                onChange={(e) => setStockInForm({ ...stockInForm, varietyId: e.target.value })}
              >
                <option value="">-- Choose Variety --</option>
                {varieties.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Cold Room</label>
                <select 
                  required className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                  value={stockInForm.roomId}
                  onChange={(e) => setStockInForm({ ...stockInForm, roomId: e.target.value })}
                >
                  <option value="">-- Choose Room --</option>
                  {coldRooms.map(r => (
                    <option key={r.id} value={r.id}>Room {r.roomNumber}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">Rack Selection</label>
                <select 
                  required className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                  value={stockInForm.rackId}
                  onChange={(e) => setStockInForm({ ...stockInForm, rackId: e.target.value })}
                >
                  <option value="">-- Choose Rack --</option>
                  {racks.filter(rk => rk.roomId === stockInForm.roomId).map(rk => (
                    <option key={rk.id} value={rk.id}>{rk.rackNumber} ({rk.availableCapacity} Free)</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Total Bags Count</label>
              <input 
                type="number" required placeholder="e.g. 120" 
                className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={stockInForm.bagsCount}
                onChange={(e) => setStockInForm({ ...stockInForm, bagsCount: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIsStockInModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-500">Cancel</button>
              <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-semibold">Confirm Store</button>
            </div>
          </form>
        </div>
      )}

      {/* STOCK OUT RELEASE MODAL POPUP */}
      {isStockOutModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={handleStockOutSubmit} className="bg-white rounded-2xl border p-6 shadow-xl w-full max-w-md space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Release Potato Bags</h3>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Lot Number</label>
              <input 
                type="text" required placeholder="Enter Lot Number" 
                className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={stockOutForm.lotNumber}
                onChange={(e) => setStockOutForm({ ...stockOutForm, lotNumber: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Bags Count to Release</label>
              <input 
                type="number" required placeholder="e.g. 20" 
                className="w-full border p-3 rounded-xl text-sm bg-slate-50 outline-none focus:border-blue-500"
                value={stockOutForm.bagsReleased}
                onChange={(e) => setStockOutForm({ ...stockOutForm, bagsReleased: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setIsStockOutModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-500">Cancel</button>
              <button type="submit" className="bg-rose-600 text-white px-5 py-2 rounded-xl text-sm font-semibold">Confirm Release</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MainDashboard;