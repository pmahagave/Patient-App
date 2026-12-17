import { useState, useEffect } from 'react';

const GENDERS = ['Male', 'Female', 'Other'];
const WARDS = ['General', 'ICU', 'Maternity', 'Pediatric', 'Surgical'];
const DEPARTMENTS = ['Cardiology', 'Neurology', 'Orthopedics', 'General Medicine', 'Pediatrics'];
const DOCTORS = ['Dr. Sharma', 'Dr. Patel', 'Dr. Singh', 'Dr. Gupta', 'Dr. Mehta'];

const empty = {
  name: '', age: '', gender: '', ward: '', department: '', doctor: '',
  admission_date: new Date().toISOString().split('T')[0]
};

export default function PatientForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (editing) setForm(editing);
    else setForm(empty);
  }, [editing]);

  const validate = () => {
    const errs = [];
    if (!form.name.trim()) errs.push('Name is required');
    else if (!/^[A-Za-z\s]+$/.test(form.name.trim())) errs.push('Name must contain letters only');
    const age = Number(form.age);
    if (isNaN(age) || age < 0 || age > 120) errs.push('Age must be between 0 and 120');
    if (!form.gender) errs.push('Gender is required');
    if (!form.ward) errs.push('Ward is required');
    if (!form.department) errs.push('Department is required');
    if (!form.doctor) errs.push('Doctor is required');
    if (!form.admission_date) errs.push('Admission date is required');
    else if (new Date(form.admission_date) > new Date()) errs.push('Admission date cannot be in future');
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (errs.length) { setErrors(errs); return; }
    try {
      await onSave({ ...form, age: Number(form.age) });
      setErrors([]);
      if (!editing) setForm(empty); // Add केल्यावर फॉर्म रिकामा करा
    } catch (err) {
      setErrors(err.response?.data?.errors || ['Failed to save patient']);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <form onSubmit={submit} className="form-card">
      <h3>{editing ? '✏️ Edit Patient' : '➕ Add New Patient'}</h3>

      {errors.length > 0 && (
        <div className="error-box">
          {errors.map((e, i) => <div key={i}>• {e}</div>)}
        </div>
      )}

      <div className="form-grid">
        <div className="input-group">
          <label>Full Name</label>
          <input placeholder="e.g. Annapurna Patil" value={form.name} onChange={set('name')} />
        </div>

        <div className="input-group">
          <label>Age</label>
          <input placeholder="0 - 120" type="number" value={form.age} onChange={set('age')} />
        </div>

        <div className="input-group">
          <label>Gender</label>
          <select value={form.gender} onChange={set('gender')}>
            <option value="">Select Gender</option>
            {GENDERS.map(g => <option key={g}>{g}</option>)}
          </select>
        </div>

        <div className="input-group">
          <label>Ward</label>
          <select value={form.ward} onChange={set('ward')}>
            <option value="">Select Ward</option>
            {WARDS.map(w => <option key={w}>{w}</option>)}
          </select>
        </div>

        <div className="input-group">
          <label>Department</label>
          <select value={form.department} onChange={set('department')}>
            <option value="">Select Department</option>
            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>

        <div className="input-group">
          <label>Doctor</label>
          <select value={form.doctor} onChange={set('doctor')}>
            <option value="">Select Doctor</option>
            {DOCTORS.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>

        <div className="input-group">
          <label>Admission Date</label>
          <input type="date" value={form.admission_date} onChange={set('admission_date')} />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {editing ? 'Update Patient' : 'Save Patient'}
        </button>
        {editing && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}