import React, { useState, useEffect } from 'react';
import { db } from '../firebase/firebaseConfig'; // Apne firebase config ka path check kar lena
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { FiPlus, FiTrash2, FiEdit2, FiGrid, FiCheckCircle, FiAlertTriangle } from 'react-icons/fi';

const ColdRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState(null);

  // Form Fields
  const [roomNumber, setRoomNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [status, setStatus] = useState('Active');

  const roomsCollectionRef = collection(db, 'coldRooms');

  // Real-time Data Fetching
  useEffect(() => {
    const unsubscribe = onSnapshot(roomsCollectionRef, (snapshot) => {
      const roomData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRooms(roomData);
    });
    return () => unsubscribe();
  }, []);

  // Open Modal for Add
  const handleOpenAddModal = () => {
    setIsEditing(false);
    setRoomNumber('');
    setCapacity('');
    setStatus('Active');
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEditModal = (room) => {
    setIsEditing(true);
    setCurrentRoomId(room.id);
    setRoomNumber(room.roomNumber);
    setCapacity(room.capacity);
    setStatus(room.status);
    setIsModalOpen(true);
  };

  // Add or Update Room
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const capNum = parseInt(capacity) || 0;
    
    // Naye room ke liye default occupied 0 hoga, edit par purana hi rahega
    const roomPayload = {
      roomNumber,
      capacity: capNum,
      status,
    };

    try {
      if (isEditing) {
        const roomDoc = doc(db, 'coldRooms', currentRoomId);
        // Find existing room to keep occupied capacity intact
        const existing = rooms.find(r => r.id === currentRoomId);
        const occupied = existing ? existing.occupiedCapacity || 0 : 0;
        
        await updateDoc(roomDoc, {
          ...roomPayload,
          occupiedCapacity: occupied,
          availableCapacity: capNum - occupied
        });
      } else {
        await addDoc(roomsCollectionRef, {
          ...roomPayload,
          occupiedCapacity: 0,
          availableCapacity: capNum
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving cold room: ", error);
    }
  };

  // Delete Room
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this Cold Room?")) {
      try {
        await deleteDoc(doc(db, 'coldRooms', id));
      } catch (error) {
        console.error("Error deleting room: ", error);
      }
    }
  };

  // Quick stats calculation
  const totalRooms = rooms.length;
  const totalCapacity = rooms.reduce((acc, curr) => acc + (curr.capacity || 0), 0);
  const activeRooms = rooms.filter(r => r.status === 'Active').length;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header section */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Cold Room Management</h1>
          <p className="text-sm text-gray-500">Manage storage areas and monitor cold room capacity</p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-all shadow"
        >
          <FiPlus /> Add Cold Room
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><FiGrid size={24} /></div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Total Cold Rooms</p>
            <h3 className="text-2xl font-bold text-gray-800">{totalRooms}</h3>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-green-100 text-green-600 rounded-lg"><FiCheckCircle size={24} /></div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Active Rooms</p>
            <h3 className="text-2xl font-bold text-gray-800">{activeRooms}</h3>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-lg"><FiAlertTriangle size={24} /></div>
          <div>
            <p className="text-sm text-gray-400 font-medium">Total Capacity (Bags)</p>
            <h3 className="text-2xl font-bold text-gray-800">{totalCapacity}</h3>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold border-b border-gray-100">
              <th className="p-4">Room Number</th>
              <th className="p-4">Total Capacity (Bags)</th>
              <th className="p-4">Occupied</th>
              <th className="p-4">Available Space</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
            {rooms.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-8 text-gray-400">No cold rooms registered yet.</td>
              </tr>
            ) : (
              rooms.map((room) => (
                <tr key={room.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-semibold text-blue-600">{room.roomNumber}</td>
                  <td className="p-4">{room.capacity} bags</td>
                  <td className="p-4">
                    <span className="bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                      {room.occupiedCapacity || 0} bags
                    </span>
                  </td>
                  <td className="p-4 text-green-600 font-medium">{room.availableCapacity ?? room.capacity} bags</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      room.status === 'Active' ? 'bg-green-100 text-green-800' :
                      room.status === 'Full' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {room.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center gap-3">
                      <button 
                        onClick={() => handleOpenEditModal(room)}
                        className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(room.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {isEditing ? 'Edit Cold Room' : 'Register New Cold Room'}
            </h2>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">Room Number</label>
                <input 
                  type="text" 
                  value={roomNumber} 
                  onChange={(e) => setRoomNumber(e.target.value)}
                  placeholder="e.g. Room-01" 
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-blue-500"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">Max Capacity (Bags)</label>
                <input 
                  type="number" 
                  value={capacity} 
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="e.g. 5000" 
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-blue-500"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 block mb-1">Status</label>
                <select 
                  value={status} 
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-2.5 text-sm focus:outline-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Full">Full</option>
                </select>
              </div>
              <div className="flex gap-3 justify-end mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  {isEditing ? 'Save Changes' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ColdRooms;