import { useState } from 'react';

// 間取りの選択肢
const LAYOUT_OPTIONS = [
  '1R', '1K', '1DK', '1LDK',
  '2K', '2DK', '2LDK',
  '3K', '3DK', '3LDK',
  '4LDK以上',
];

// 物件の新規登録・編集に使うモーダルフォーム
// initialData が null なら新規登録、値があれば編集モード
export default function PropertyForm({ initialData = null, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState({
    name:   initialData?.name   ?? '',
    rent:   initialData?.rent   ?? '',
    area:   initialData?.area   ?? '',
    layout: initialData?.layout ?? '1K',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // rentは数値に変換して渡す
    onSubmit({ ...form, rent: Number(form.rent) });
  };

  const isEdit = initialData !== null;

  return (
    // オーバーレイ背景クリックでモーダルを閉じる
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{isEdit ? '物件を編集' : '物件を新規登録'}</h2>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="name">物件名</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="例：サンシャインマンション渋谷"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="rent">家賃（円）</label>
            <input
              id="rent"
              name="rent"
              type="number"
              value={form.rent}
              onChange={handleChange}
              placeholder="例：100000"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="area">エリア名</label>
            <input
              id="area"
              name="area"
              type="text"
              value={form.area}
              onChange={handleChange}
              placeholder="例：東京都渋谷区"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="layout">間取り</label>
            <select
              id="layout"
              name="layout"
              value={form.layout}
              onChange={handleChange}
              required
            >
              {LAYOUT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={onCancel}
              disabled={submitting}
            >
              キャンセル
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '保存中...' : isEdit ? '更新する' : '登録する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
