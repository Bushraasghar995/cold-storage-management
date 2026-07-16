import React, { useState } from 'react';

const TempLogsView = () => {
  const [tempLogs] = useState([
    { id: 1, time: '10:00 AM', room: 'Room A', temp: '4.1°C', humidity: '90%', alert: 'None' },
    { id: 2, time: '11:00 AM', room: 'Room B', temp: '5.5°C', humidity: '87%', alert: 'High Temp Warning' },
    { id: 3, time: '12:00 PM', room: 'Room C', temp: '3.0°C', humidity: '40%', alert: 'None' },
  ]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100">
        <h3 className="text-lg font-bold text-slate-800">Live Temperature & Logger Stream</h3>
      </div>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-100">
            <th className="p-4">Timestamp</th>
            <th className="p-4">Cold Room</th>
            <th className="p-4">Temperature</th>
            <th className="p-4">Humidity %</th>
            <th className="p-4">System Alerts</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
          {tempLogs.map((log) => (
            <tr key={log.id} className="hover:bg-slate-50/50 transition">
              <td className="p-4 text-slate-400 font-medium">{log.time}</td>
              <td className="p-4 font-semibold text-slate-700">{log.room}</td>
              <td className="p-4 font-mono font-bold text-slate-800">{log.temp}</td>
              <td className="p-4">{log.humidity}</td>
              <td className="p-4">
                <span className={`text-xs font-medium ${log.alert === 'None' ? 'text-slate-400' : 'text-rose-600 font-bold'}`}>
                  {log.alert}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TempLogsView;