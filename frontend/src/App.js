import { useState, useEffect } from 'react';
import './App.css';
import { getPatients, addPatient, updatePatient, deletePatient, dischargePatient } from './api';
import PatientForm from './components/PatientForm';
import PatientList from './components/PatientList';
import FilterBar from './components/FilterBar';

function App() {
  const [patients, setPatients] = useState([]);
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ ward: '', department: '', doctor: '', search: '' });

  const load = async () => {
    try {
      const res = await getPatients();
      setPatients(res.data);
    } catch (err) {
      console.error("Backend connect nahi zala:", err);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (data) => {
    try {
      if (editing) await updatePatient(editing.id, data);
      else await addPatient(data);
      setEditing(null);
      load();
    } catch (err) {
      throw err; // PatientForm मध्ये एरर दाखवण्यासाठी
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      await deletePatient(id);
      load();
    }
  };

  const handleDischarge = async (id) => {
    await dischargePatient(id);
    load();
  };

  const filtered = patients.filter(p => {
    if (filters.ward && p.ward !== filters.ward) return false;
    if (filters.department && p.department !== filters.department) return false;
    if (filters.doctor && p.doctor !== filters.doctor) return false;
    if (filters.search && !p.name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  const admittedCount = patients.filter(p => p.status === 'Admitted').length;
  const dischargedCount = patients.filter(p => p.status === 'Discharged').length;
  const uniqueWards = new Set(patients.map(p => p.ward)).size;

  return (
    <div className="app-container">
      <div className="header">
        <div>
          <h1>🏥 Patient Admission Management</h1>
          <p>Manage admitted patients, wards, and discharge status</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Patients</div>
          <div className="stat-value">{patients.length}</div>
        </div>
        <div className="stat-card admitted">
          <div className="stat-label">Currently Admitted</div>
          <div className="stat-value">{admittedCount}</div>
        </div>
        <div className="stat-card discharged">
          <div className="stat-label">Discharged</div>
          <div className="stat-value">{dischargedCount}</div>
        </div>
        <div className="stat-card wards">
          <div className="stat-label">Active Wards</div>
          <div className="stat-value">{uniqueWards}</div>
        </div>
      </div>

      <PatientForm editing={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
      <FilterBar filters={filters} setFilters={setFilters} patients={patients} />
      <PatientList
        patients={filtered}
        onEdit={setEditing}
        onDelete={handleDelete}
        onDischarge={handleDischarge}
      />
    </div>
  );
}

export default App;