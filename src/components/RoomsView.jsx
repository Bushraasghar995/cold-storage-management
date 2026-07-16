import React, { useState } from 'react';

const RoomsView = () => {
  const [rooms] = useState([
    { id: 'Room A', type: 'Vegetables', currentTemp: '4°C', humidity: '90%', status: 'Stable' },
    { id: 'Room B', type: 'Fruits', currentTemp: '2°C', humidity: '85%', status: 'Review Needed' },
    { id: 'Room C', type: 'Dairy', currentTemp: '3°C', humidity: '40%', status: 'Stable' },
  ]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {rooms.map((room) => (
        <div key={room.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-slate-800">{room.id}</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">{room.type}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${room.status === 'Stable' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                {room.status}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-50 p-3 rounded-xl text-center">
                <p className="text-xs text-slate-400 font-medium">Temperature</p>
                <p className="text-xl font-bold text-slate-800 mt-1">{room.currentTemp}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl text-center">
                <p className="text-xs text-slate-400 font-medium">Humidity</p>
                <p className="text-xl font-bold text-slate-800 mt-1">{room.humidity}</p>
              </div>
            </div>
          </div>
          <button className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl mt-4 transition">
            Manage Controls
          </button>
        </div>
      ))}
    </div>
  );
};

export default RoomsView;