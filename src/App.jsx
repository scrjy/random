import { useMemo, useState } from 'react'
import './styles/app.css'

function clampInt(v) {
  const n = Number(v)
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.floor(n))
}

function pickUniqueFromPool(pool, count) {
  const arr = [...pool]

  // Fisher–Yates shuffle
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, count).sort((a, b) => a - b)
}

export default function App() {
  const [전체지원자, set전체지원자] = useState(0)
  const [모집인원, set모집인원] = useState(0)

  const [conditions, setConditions] = useState([
    { id: crypto.randomUUID(), name: 'A조건', idsText: '' },
    { id: crypto.randomUUID(), name: 'B조건', idsText: '' },
  ])

  function parseIds(text, n) {
    // "3, 5 7" 같은 입력 허용
    const parts = String(text ?? '')
      .split(/[\s,]+/)
      .filter(Boolean)
    const nums = parts
      .map((p) => Number(p))
      .filter((v) => Number.isInteger(v))
      .filter((v) => v >= 1 && v <= n)
    return new Set(nums)
  }

  // 우선순위 번호 Set(조건 여러개 중복 자동 제거)
  const 우선순위번호Set = useMemo(() => {
    const nn = clampInt(전체지원자)
    const s = new Set()
    conditions.forEach((c) => {
      const ids = parseIds(c.idsText, nn)
      ids.forEach((id) => s.add(id))
    })
    return s
  }, [conditions, 전체지원자])

  const 우선순위인원 = 우선순위번호Set.size

  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const canDraw = useMemo(() => {
    const nn = clampInt(전체지원자)
    const xx = clampInt(모집인원)

    if (nn === 0) return false
    if (xx === 0) return false
    if (xx > nn) return false
    if (우선순위인원 > nn) return false
    if (우선순위인원 > xx) return false

    const 추첨인원 = xx - 우선순위인원
    const 추첨대상인원 = nn - 우선순위인원
    if (추첨인원 > 추첨대상인원) return false

    return true
  }, [전체지원자, 모집인원, 우선순위인원])

  const handleAddCondition = () => {
    setConditions((prev) => [
      ...prev,
      { id: crypto.randomUUID(), name: `조건${prev.length + 1}`, idsText: '' },
    ])
  }

  const handleRemoveCondition = (id) => {
    setConditions((prev) => prev.filter((c) => c.id !== id))
  }

  const handleChangeCondition = (id, key, value) => {
    setConditions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [key]: value } : c))
    )
  }

  const draw = () => {
    setError('')
    const nn = clampInt(전체지원자)
    const xx = clampInt(모집인원)

    if (우선순위인원 > nn) {
      setError('우선순위 충족자 수가 전체 지원자 수보다 큽니다.')
      setResult(null)
      return
    }
    if (우선순위인원 > xx) {
      setError('우선순위 충족자 수가 모집 인원보다 큽니다.')
      setResult(null)
      return
    }

    const 추첨대상인원 = nn - 우선순위인원
    const 추첨인원 = xx - 우선순위인원

    if (추첨인원 > 추첨대상인원) {
      setError('추첨 인원이 추첨 대상 인원보다 많습니다.')
      setResult(null)
      return
    }

    // 우선순위 번호 제외한 풀 만들기
    const pool = []
    for (let i = 1; i <= nn; i++) {
      if (!우선순위번호Set.has(i)) pool.push(i)
    }

    // 남은 풀에서 (모집인원 - 우선순위인원)만큼 랜덤 뽑기
    const 랜덤당첨 = pickUniqueFromPool(pool, 추첨인원)

    // 최종 당첨 = 우선순위 + 랜덤
    const 우선순위번호 = [...우선순위번호Set].sort((a, b) => a - b)
    const 최종당첨 = [...우선순위번호, ...랜덤당첨].sort((a, b) => a - b)

    setResult({
      전체지원자: nn,
      모집인원: xx,
      우선순위인원,
      추첨대상인원,
      추첨인원,
      우선순위번호,
      랜덤당첨,
      최종당첨,
    })
  }

  return (
    <div className="container">
      <h1>돌봄교실 추첨</h1>

      <div className="card">
        <div className="row">
          <label>전체 지원자</label>
          <input
            type="number"
            min="0"
            value={전체지원자}
            onChange={(e) => set전체지원자(e.target.value)}
            placeholder="예: 100"
          />
        </div>

        <div className="row">
          <label>모집 인원</label>
          <input
            type="number"
            min="0"
            value={모집인원}
            onChange={(e) => set모집인원(e.target.value)}
            placeholder="예: 10"
          />
        </div>
      </div>

      <div className="card">
        <div className="headerRow">
          <h2>우선순위 조건 충족자</h2>
          <button className="btn ghost" onClick={handleAddCondition}>
            + 조건 추가
          </button>
        </div>

        {conditions.map((c) => (
          <div className="row" key={c.id}>
            <input
              className="nameInput"
              value={c.name}
              lang="ko"
              inputMode="text"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) =>
                handleChangeCondition(c.id, 'name', e.target.value)
              }
            />

            {/* 우선순위 충족자 번호 입력 */}
            <input
              className="idsInput"
              value={c.idsText}
              onChange={(e) =>
                handleChangeCondition(c.id, 'idsText', e.target.value)
              }
              placeholder="번호 입력 (예: 3, 5, 7)"
            />

            <button
              className="btn danger"
              onClick={() => handleRemoveCondition(c.id)}
            >
              삭제
            </button>
          </div>
        ))}

        <div className="summary">
          <div>우선순위 인원 = {우선순위인원}명</div>
          <div>추첨 대상 인원 = {clampInt(전체지원자) - 우선순위인원}명</div>
          <div>추첨 인원 = {clampInt(모집인원) - 우선순위인원}명</div>
        </div>

        {우선순위인원 > clampInt(전체지원자) && (
          <div className="error">
            ⚠️ 우선순위 충족자 수가 전체 지원자 수보다 큽니다.
          </div>
        )}
        {우선순위인원 > clampInt(모집인원) && (
          <div className="error">
            ⚠️ 우선순위 충족자 수가 모집 인원보다 큽니다.
          </div>
        )}
      </div>

      <div className="actions">
        <button className="btn" disabled={!canDraw} onClick={draw}>
          추첨 시작하기
        </button>
      </div>

      {error && <div className="card errorBox">{error}</div>}

      {result && (
        <div className="card">
          <h2>결과</h2>
          <div className="muted">전체 지원자 : {result.전체지원자}명</div>
          <div className="muted">모집 인원 : {result.모집인원}명</div>
          <div className="muted">
            우선순위 조건 충족자 : {result.우선순위인원}명
          </div>
          <div className="muted">남은 인원 : {result.추첨대상인원}명</div>
          <div className="muted">추첨 인원 : {result.추첨인원}명</div>
          <hr />
          <div className="result">
            ✅ 최종 당첨 : {result.모집인원}명{' '}
            <span className="warning">
              (우선순위 충족자 {result.우선순위인원}명 포함)
            </span>
          </div>

          <div className="picked highlight">
            🎯 당첨 번호 (총 {result.모집인원}명) :{' '}
            <span className="pickedNumbers">
              {result.최종당첨.join(', ') || '(없음)'}
            </span>
          </div>

          <div className="muted" style={{ marginTop: '10px' }}>
            우선순위 충족자 번호 :{' '}
            <b>{result.우선순위번호.join(', ') || '(없음)'}</b>
          </div>
          <div className="muted" style={{ marginTop: '6px' }}>
            추첨 당첨 번호 : <b>{result.랜덤당첨.join(', ') || '(없음)'}</b>
          </div>
        </div>
      )}
    </div>
  )
}
