export default function FilterBar({ filters, setFilters, patients }) {
  const wards = [...new Set(patients.map(p => p.ward))];
  const depts = [...new Set(patients.map(p => p.department))];
  const doctors = [...new Set(patients.map(p => p.doctor))];

  return (
    <div className="filter-bar">
      <input
        placeholder="🔍 Search by patient name..."
        value={filters.search}
        onChange={e => setFilters({ ...filters, search: e.target.value })}
        style={{ flex: 2 }}
      />
      <select value={filters.ward} onChange={e => setFilters({ ...filters, ward: e.target.value })}>
        <option value="">All Wards</option>
        {wards.map(w => <option key={w}>{w}</option>)}
      </select>
      <select value={filters.department} onChange={e => setFilters({ ...filters, department: e.target.value })}>
        <option value="">All Departments</option>
        {depts.map(d => <option key={d}>{d}</option>)}
      </select>
      <select value={filters.doctor} onChange={e => setFilters({ ...filters, doctor: e.target.value })}>
        <option value="">All Doctors</option>
        {doctors.map(d => <option key={d}>{d}</option>)}
      </select>
    </div>
  );
}