from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import date

app = Flask(__name__)
CORS(app)

DB = 'patients.db'

def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age INTEGER NOT NULL,
            gender TEXT NOT NULL,
            ward TEXT NOT NULL,
            department TEXT NOT NULL,
            doctor TEXT NOT NULL,
            admission_date TEXT NOT NULL,
            status TEXT DEFAULT 'Admitted'
        )
    ''')
    conn.commit()
    conn.close()

init_db()

GENDERS = ['Male', 'Female', 'Other']
WARDS = ['General', 'ICU', 'Maternity', 'Pediatric', 'Surgical']
DEPARTMENTS = ['Cardiology', 'Neurology', 'Orthopedics', 'General Medicine', 'Pediatrics']
DOCTORS = ['Dr. Sharma', 'Dr. Patel', 'Dr. Singh', 'Dr. Gupta', 'Dr. Mehta']

def validate_patient(data):
    errors = []

    name = (data.get('name') or '').strip()
    if not name:
        errors.append('Name is required')
    elif not name.replace(' ', '').isalpha():
        errors.append('Name must contain letters only')

    try:
        age = int(data.get('age'))
        if age < 0 or age > 120:
            errors.append('Age must be between 0 and 120')
    except (ValueError, TypeError):
        errors.append('Age must be a number')

    if data.get('gender') not in GENDERS:
        errors.append('Invalid gender')
    if data.get('ward') not in WARDS:
        errors.append('Invalid ward')
    if data.get('department') not in DEPARTMENTS:
        errors.append('Invalid department')
    if data.get('doctor') not in DOCTORS:
        errors.append('Invalid doctor')

    adm = data.get('admission_date')
    if not adm:
        errors.append('Admission date is required')
    else:
        try:
            if date.fromisoformat(adm) > date.today():
                errors.append('Admission date cannot be in the future')
        except ValueError:
            errors.append('Invalid date format (YYYY-MM-DD)')

    return errors


@app.route('/patients', methods=['GET'])
def list_patients():
    conn = get_db()
    rows = conn.execute('SELECT * FROM patients ORDER BY id DESC').fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route('/patients', methods=['POST'])
def add_patient():
    data = request.get_json()
    errors = validate_patient(data)
    if errors:
        return jsonify({'errors': errors}), 400

    conn = get_db()
    cur = conn.execute('''
        INSERT INTO patients (name, age, gender, ward, department, doctor, admission_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'Admitted')
    ''', (
        data['name'].strip(), int(data['age']), data['gender'], data['ward'],
        data['department'], data['doctor'], data['admission_date']
    ))
    conn.commit()
    row = conn.execute('SELECT * FROM patients WHERE id=?', (cur.lastrowid,)).fetchone()
    conn.close()
    return jsonify(dict(row)), 201


@app.route('/patients/<int:pid>', methods=['PUT'])
def update_patient(pid):
    data = request.get_json()
    errors = validate_patient(data)
    if errors:
        return jsonify({'errors': errors}), 400

    conn = get_db()
    conn.execute('''
        UPDATE patients SET name=?, age=?, gender=?, ward=?, department=?, doctor=?, admission_date=?
        WHERE id=?
    ''', (
        data['name'].strip(), int(data['age']), data['gender'], data['ward'],
        data['department'], data['doctor'], data['admission_date'], pid
    ))
    conn.commit()
    row = conn.execute('SELECT * FROM patients WHERE id=?', (pid,)).fetchone()
    conn.close()
    return jsonify(dict(row))


@app.route('/patients/<int:pid>', methods=['DELETE'])
def delete_patient(pid):
    conn = get_db()
    conn.execute('DELETE FROM patients WHERE id=?', (pid,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Deleted'})


@app.route('/patients/<int:pid>/discharge', methods=['PATCH'])
def discharge_patient(pid):
    conn = get_db()
    conn.execute("UPDATE patients SET status='Discharged' WHERE id=?", (pid,))
    conn.commit()
    row = conn.execute('SELECT * FROM patients WHERE id=?', (pid,)).fetchone()
    conn.close()
    return jsonify(dict(row))


if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port)