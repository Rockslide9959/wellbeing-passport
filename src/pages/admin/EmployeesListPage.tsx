import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { subscribeToEmployees } from '../../features/admin/employeesService'
import '../../features/events/events.css'
import '../../features/admin/admin.css'
import type { UserProfile } from '../../types/user'

export function EmployeesListPage() {
  const [employees, setEmployees] = useState<UserProfile[] | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => subscribeToEmployees(setEmployees), [])

  const filtered = useMemo(() => {
    if (!employees) return null
    const term = search.trim().toLowerCase()
    if (term.length === 0) return employees
    return employees.filter(
      (employee) =>
        employee.fullName.toLowerCase().includes(term) || employee.employeeNumber.toLowerCase().includes(term),
    )
  }, [employees, search])

  return (
    <main className="page page--tab">
      <h2>Employees</h2>

      <div className="event-field" style={{ maxWidth: 360 }}>
        <label htmlFor="employee-search">Search by name or employee number</label>
        <input
          id="employee-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="e.g. Jordan or EMP-0001"
        />
      </div>

      {employees === null && <p>Loading…</p>}
      {employees !== null && employees.length === 0 && <p>No employees have registered yet.</p>}
      {filtered !== null && employees !== null && employees.length > 0 && filtered.length === 0 && (
        <p>No employees match "{search}".</p>
      )}

      {filtered !== null && filtered.length > 0 && (
        <ul className="activity-list">
          {filtered.map((employee) => (
            <li key={employee.uid} className="activity-card">
              <h3>
                <Link to={`/admin/employees/${employee.uid}`}>{employee.fullName}</Link>
              </h3>
              <p>Employee number {employee.employeeNumber}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
