import React, { useState, useEffect } from 'react';
import { db } from '../firebase/firebaseConfig';
import { ref, push, onValue } from 'firebase/database';

const CustomersView = () => {
  const [customers, setCustomers] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // Realtime database se customers fetch karna
  useEffect(() => {
    const customersRef = ref(db, 'customers');
    const unsubscribe = onValue(customersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // Firebase object ko array mein convert karna IDs ke sath
        const customerList = Object.keys(data).map((key) => ({
          id: key,
          ...data[key],
        }));
        setCustomers(customerList);
      } else {
        setCustomers([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Naya customer database mein push karna
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    if (!name || !phone) return;

    try {
      const customersRef = ref(db, 'customers');
      await push(customersRef, {
        name: name,
        phone: phone,
        createdAt: new Date().toISOString()
      });

      // Form clear karna
      setName('');
      setPhone('');
    } catch (error) {
      console.error("Error adding customer: ", error);
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1e293b' }}>
        Customers Management
      </h2>

      {/* Add Customer Form */}
      <form onSubmit={handleAddCustomer} style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="Customer Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', flex: 1 }}
        />
        <input
          type="text"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '6px', flex: 1 }}
        />
        <button
          type="submit"
          style={{ padding: '8px 16px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
        >
          Add Customer
        </button>
      </form>

      {/* Customers List/Table */}
      <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '12px 16px', color: '#64748b' }}>Name</th>
              <th style={{ padding: '12px 16px', color: '#64748b' }}>Phone</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan="2" style={{ padding: '16px', textAlign: 'center', color: '#94a3b8' }}>
                  No customers found. Add one above!
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr key={customer.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 16px', color: '#334155', fontWeight: '500' }}>{customer.name}</td>
                  <td style={{ padding: '12px 16px', color: '#64748b' }}>{customer.phone}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomersView;