import React, { useState } from "react";

import { RiBuildingLine, RiUserLine, RiLockPasswordLine, RiSettings4Line, RiSave3Line, RiAddLine, RiRefreshLine } from 'react-icons/ri';



const SettingsView = () => {

  const [activeSubTab, setActiveSubTab] = useState("company");



  // State: Company Profile

  const [companyProfile, setCompanyProfile] = useState({

    name: "Lala Potato Cold Storage Ltd.",

    phone: "0300-1234567",

    email: "info@lalacoldstorage.com",

    address: "Sahiwal Road, Punjab, Pakistan",

    licenseNo: "CS-PK-2026-99",

    taxNo: "NTN-8827161-2"

  });



  // State: User Management

  const [users, setUsers] = useState([

    { id: 1, name: "Admin Lala", email: "admin@lala.com", role: "Administrator", status: "Active" },

    { id: 2, name: "Sajid Mahmood", email: "sajid@lala.com", role: "Operator", status: "Active" },

    { id: 3, name: "Kashif Ali", email: "kashif@lala.com", role: "Viewer", status: "Inactive" }

  ]);

  const [newUser, setNewUser] = useState({ name: "", email: "", role: "Operator" });



  // State: Change Password

  const [passwords, setPasswords] = useState({ current: "", newPass: "", confirm: "" });

  const [pwdMessage, setPwdMessage] = useState("");



  // State: System Settings

  const [systemSettings, setSystemSettings] = useState({

    storageRentPerBagMonthly: 150,

    minBillingPeriodDays: 30,

    notificationThresholdDays: 30,

    defaultCurrency: "PKR",

    maintenanceMode: false

  });



  // Handlers

  const handleCompanyUpdate = (e) => {

    e.preventDefault();

    alert("Company Profile saved successfully!");

  };



  const handleAddUser = (e) => {

    e.preventDefault();

    if (!newUser.name || !newUser.email) return;

    setUsers([...users, { id: Date.now(), ...newUser, status: "Active" }]);

    setNewUser({ name: "", email: "", role: "Operator" });

    alert("New User added successfully!");

  };



  const toggleUserStatus = (id) => {

    setUsers(users.map(u => u.id === id ? { ...u, status: u.status === "Active" ? "Inactive" : "Active" } : u));

  };



  const handlePasswordChange = (e) => {

    e.preventDefault();

    if (passwords.newPass !== passwords.confirm) {

      setPwdMessage("Confirm Password matching nahi hai!");

      return;

    }

    setPwdMessage("Password changed successfully!");

    setPasswords({ current: "", newPass: "", confirm: "" });

  };



  const handleSystemSave = (e) => {

    e.preventDefault();

    alert("System Configurations updated successfully!");

  };



  return (

    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">

     

      {/* Settings Navigation Sub-Tabs */}

      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-100 pb-4">

        <button

          onClick={() => setActiveSubTab("company")}

          className={`py-2 px-4 rounded-xl font-bold text-xs transition flex items-center gap-2 ${

            activeSubTab === "company" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-50 text-slate-600 hover:bg-slate-100"

          }`}

        >

          <RiBuildingLine /> Company Profile

        </button>

        <button

          onClick={() => setActiveSubTab("users")}

          className={`py-2 px-4 rounded-xl font-bold text-xs transition flex items-center gap-2 ${

            activeSubTab === "users" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-50 text-slate-600 hover:bg-slate-100"

          }`}

        >

          <RiUserLine /> User Management

        </button>

        <button

          onClick={() => setActiveSubTab("password")}

          className={`py-2 px-4 rounded-xl font-bold text-xs transition flex items-center gap-2 ${

            activeSubTab === "password" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-50 text-slate-600 hover:bg-slate-100"

          }`}

        >

          <RiLockPasswordLine /> Change Password

        </button>

        <button

          onClick={() => setActiveSubTab("system")}

          className={`py-2 px-4 rounded-xl font-bold text-xs transition flex items-center gap-2 ${

            activeSubTab === "system" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-50 text-slate-600 hover:bg-slate-100"

          }`}

        >

          <RiSettings4Line /> System Settings

        </button>

      </div>



      {/* --- COMPANY PROFILE SUB-TAB --- */}

      {activeSubTab === "company" && (

        <form onSubmit={handleCompanyUpdate} className="space-y-4 max-w-xl">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Company Name</label>

              <input

                type="text"

                value={companyProfile.name}

                onChange={(e) => setCompanyProfile({ ...companyProfile, name: e.target.value })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

                required

              />

            </div>

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Phone Number</label>

              <input

                type="text"

                value={companyProfile.phone}

                onChange={(e) => setCompanyProfile({ ...companyProfile, phone: e.target.value })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

                required

              />

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Email Address</label>

              <input

                type="email"

                value={companyProfile.email}

                onChange={(e) => setCompanyProfile({ ...companyProfile, email: e.target.value })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

                required

              />

            </div>

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Office Address</label>

              <input

                type="text"

                value={companyProfile.address}

                onChange={(e) => setCompanyProfile({ ...companyProfile, address: e.target.value })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

                required

              />

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">License No / Ref</label>

              <input

                type="text"

                value={companyProfile.licenseNo}

                onChange={(e) => setCompanyProfile({ ...companyProfile, licenseNo: e.target.value })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

              />

            </div>

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">NTN / Tax ID</label>

              <input

                type="text"

                value={companyProfile.taxNo}

                onChange={(e) => setCompanyProfile({ ...companyProfile, taxNo: e.target.value })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

              />

            </div>

          </div>

          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl shadow-md transition flex items-center gap-2">

            <RiSave3Line /> Save Company Profile

          </button>

        </form>

      )}



      {/* --- USER MANAGEMENT SUB-TAB --- */}

      {activeSubTab === "users" && (

        <div className="space-y-6">

          <form onSubmit={handleAddUser} className="bg-slate-50 p-4 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-4 items-end max-w-3xl">

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Full Name</label>

              <input

                type="text"

                value={newUser.name}

                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}

                placeholder="Ex: Bilal Ahmad"

                className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"

                required

              />

            </div>

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Email</label>

              <input

                type="email"

                value={newUser.email}

                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}

                placeholder="Ex: bilal@lala.com"

                className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-semibold"

                required

              />

            </div>

            <div className="flex gap-2">

              <div className="flex-1">

                <label className="block text-xs font-black text-slate-700 mb-1">Role</label>

                <select

                  value={newUser.role}

                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}

                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700"

                >

                  <option value="Administrator">Admin</option>

                  <option value="Operator">Operator</option>

                  <option value="Viewer">Viewer</option>

                </select>

              </div>

              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-4 rounded-lg h-10 shadow-sm flex items-center gap-1">

                <RiAddLine /> Add

              </button>

            </div>

          </form>



          {/* User List Table */}

          <div className="overflow-x-auto border border-slate-100 rounded-xl">

            <table className="w-full text-left border-collapse">

              <thead>

                <tr className="bg-slate-50 text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">

                  <th className="p-3">User Name</th>

                  <th className="p-3">Email Address</th>

                  <th className="p-3">Role</th>

                  <th className="p-3">Status</th>

                  <th className="p-3 text-right">Action</th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-50 text-xs font-semibold text-slate-700">

                {users.map(u => (

                  <tr key={u.id} className="hover:bg-slate-50/50">

                    <td className="p-3 font-bold text-slate-800">{u.name}</td>

                    <td className="p-3">{u.email}</td>

                    <td className="p-3">

                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${

                        u.role === "Administrator" ? "bg-violet-50 text-violet-600" : u.role === "Operator" ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-600"

                      }`}>

                        {u.role}

                      </span>

                    </td>

                    <td className="p-3">

                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${

                        u.status === "Active" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"

                      }`}>

                        {u.status}

                      </span>

                    </td>

                    <td className="p-3 text-right">

                      <button

                        onClick={() => toggleUserStatus(u.id)}

                        className={`text-[10px] font-extrabold px-2 py-1 rounded transition ${

                          u.status === "Active" ? "text-rose-500 hover:bg-rose-50" : "text-emerald-500 hover:bg-emerald-50"

                        }`}

                      >

                        {u.status === "Active" ? "Deactivate" : "Activate"}

                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      )}



      {/* --- CHANGE PASSWORD SUB-TAB --- */}

      {activeSubTab === "password" && (

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">

          {pwdMessage && (

            <div className={`p-3 rounded-xl text-xs font-bold ${

              pwdMessage.includes("nahi") ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"

            }`}>

              {pwdMessage}

            </div>

          )}

          <div>

            <label className="block text-xs font-black text-slate-700 mb-1">Current Password</label>

            <input

              type="password"

              value={passwords.current}

              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}

              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"

              required

            />

          </div>

          <div>

            <label className="block text-xs font-black text-slate-700 mb-1">New Password</label>

            <input

              type="password"

              value={passwords.newPass}

              onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}

              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"

              required

            />

          </div>

          <div>

            <label className="block text-xs font-black text-slate-700 mb-1">Confirm New Password</label>

            <input

              type="password"

              value={passwords.confirm}

              onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}

              className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"

              required

            />

          </div>

          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl shadow-md transition flex items-center gap-2">

            <RiRefreshLine /> Update Password

          </button>

        </form>

      )}



      {/* --- SYSTEM CONFIGS SUB-TAB --- */}

      {activeSubTab === "system" && (

        <form onSubmit={handleSystemSave} className="space-y-4 max-w-xl">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Rent Cost (per Bag/Month - PKR)</label>

              <input

                type="number"

                value={systemSettings.storageRentPerBagMonthly}

                onChange={(e) => setSystemSettings({ ...systemSettings, storageRentPerBagMonthly: parseInt(e.target.value) })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

                required

              />

            </div>

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Min. Billing Calculation Days</label>

              <input

                type="number"

                value={systemSettings.minBillingPeriodDays}

                onChange={(e) => setSystemSettings({ ...systemSettings, minBillingPeriodDays: parseInt(e.target.value) })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

                required

              />

            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Expiry Alerts Trigger Threshold (Days)</label>

              <input

                type="number"

                value={systemSettings.notificationThresholdDays}

                onChange={(e) => setSystemSettings({ ...systemSettings, notificationThresholdDays: parseInt(e.target.value) })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-semibold text-slate-800"

                required

              />

            </div>

            <div>

              <label className="block text-xs font-black text-slate-700 mb-1">Default System Currency</label>

              <select

                value={systemSettings.defaultCurrency}

                onChange={(e) => setSystemSettings({ ...systemSettings, defaultCurrency: e.target.value })}

                className="w-full text-xs p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700"

              >

                <option value="PKR">PKR (Rs.)</option>

                <option value="USD">USD ($)</option>

              </select>

            </div>

          </div>

          <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-xl">

            <input

              type="checkbox"

              checked={systemSettings.maintenanceMode}

              onChange={(e) => setSystemSettings({ ...systemSettings, maintenanceMode: e.target.checked })}

              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"

              id="maintenance-check"

            />

            <label htmlFor="maintenance-check" className="text-xs font-black text-slate-700 select-none cursor-pointer">

              Activate Maintenance Mode (Prevents non-admin logins)

            </label>

          </div>

          <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs px-5 py-3 rounded-xl shadow-md transition flex items-center gap-2">

            <RiSave3Line /> Save System Configurations

          </button>

        </form>

      )}



    </div>

  );

};



export default SettingsView; 