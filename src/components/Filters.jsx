export default function Filters({ filters, setFilters }) {
  return (
    <div className="card">
      <div className="row">
        <label>카테고리</label>
        <select
          value={filters.category}
          onChange={(e) =>
            setFilters((p) => ({ ...p, category: e.target.value }))
          }
        >
          <option value="">전체</option>
          <option value="easy">easy</option>
          <option value="normal">normal</option>
          <option value="hard">hard</option>
        </select>
      </div>

      <div className="row">
        <label>타입</label>
        <select
          value={filters.type}
          onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value }))}
        >
          <option value="">전체</option>
          <option value="A">A</option>
          <option value="B">B</option>
        </select>
      </div>
    </div>
  )
}
