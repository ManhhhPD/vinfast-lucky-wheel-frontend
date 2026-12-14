import React, { useEffect, useState } from 'react'
import { fetchSpinHistory } from '../api'

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
})

function formatSpinTime(timestamp) {
  const parts = dateFormatter.formatToParts(new Date(timestamp))
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.hour}:${values.minute} ${values.day}/${values.month}/${values.year}`
}

export default function SpinHistory() {
  const [items, setItems] = useState([])
  const [nextBeforeId, setNextBeforeId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  async function loadHistory(beforeId = null) {
    setLoading(true)
    setError(false)
    try {
      const page = await fetchSpinHistory(beforeId)
      setItems((previous) => beforeId === null ? page.items : [...previous, ...page.items])
      setNextBeforeId(page.next_before_id)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Lịch sử quay | Vinfast Hoàng Anh'
    void loadHistory()
  }, [])

  return (
    <div className="app history-app">
      <main className="main history-main">
        <a className="history-link" href={import.meta.env.BASE_URL}>Về vòng quay</a>
        <h1>Lịch sử quay</h1>
        <section className="history-card" aria-label="Danh sách lượt quay">
          {items.length > 0 && (
            <ul className="history-list">
              {items.map((item) => (
                <li key={item.spin_id}>
                  <dl className="history-details">
                    <div>
                      <dt>Tên khách hàng</dt>
                      <dd>{item.player_name}</dd>
                    </div>
                    <div>
                      <dt>Số điện thoại</dt>
                      <dd>{item.masked_phone_number ?? 'Chưa cung cấp'}</dd>
                    </div>
                    <div>
                      <dt>Địa chỉ</dt>
                      <dd>{item.has_address ? 'Đã ẩn' : 'Chưa cung cấp'}</dd>
                    </div>
                    <div>
                      <dt>Giải thưởng</dt>
                      <dd><strong>{item.prize_name}</strong></dd>
                    </div>
                    <div>
                      <dt>Thời gian</dt>
                      <dd><time dateTime={item.created_at}>{formatSpinTime(item.created_at)}</time></dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          )}
          {loading && <p className="history-status" role="status">Đang tải lịch sử quay...</p>}
          {!loading && !error && items.length === 0 && <p className="history-status">Chưa có lượt quay nào.</p>}
          {error && <p className="error-text" role="alert">Không tải được lịch sử quay. Vui lòng thử lại.</p>}
          {(nextBeforeId !== null || error) && (
            <div className="history-actions">
              <button
                type="button"
                className="history-link"
                disabled={loading}
                onClick={() => loadHistory(nextBeforeId)}
              >
                {error ? 'Thử lại' : 'Tải thêm'}
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
