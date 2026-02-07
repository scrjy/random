export default function Result({ picked, filteredCount }) {
  return (
    <div className="card">
      <div className="muted">조건에 맞는 후보 수: {filteredCount}</div>
      <div className="result">
        {picked ? `🎉 결과: ${picked.name}` : '❌ 조건에 맞는 항목이 없습니다.'}
      </div>
    </div>
  )
}
