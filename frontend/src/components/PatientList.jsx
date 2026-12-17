export default function PatientList({ patients, onEdit, onDelete, onDischarge }) {
  if (!patients.length) {
    return (
      <div className="table-card">
        <div className="empty-state">No patients found matching your criteria.</div>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Ward</th>
              <th>Department</th>
              <th>Doctor</th>
              <th>Admission</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map(p => (
              <tr key={p.id}>
                <td><strong>{p.name}</strong></td>
                <td>{p.age}</td>
                <td>{p.gender}</td>
                <td>{p.ward}</td>
                <td>{p.department}</td>
                <td>{p.doctor}</td>
                <td>{p.admission_date}</td>
                <td>
                  <span className={`badge ${p.status === 'Admitted' ? 'badge-admitted' : 'badge-discharged'}`}>
                    {p.status}
                  </span>
                </td>
                <td>
                  <div className="actions-cell">
                    <button className="btn btn-sm btn-edit" onClick={() => onEdit(p)}>Edit</button>
                    {p.status === 'Admitted' && (
                      <button className="btn btn-sm btn-discharge" onClick={() => onDischarge(p.id)}>Discharge</button>
                    )}
                    <button className="btn btn-sm btn-delete" onClick={() => onDelete(p.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}