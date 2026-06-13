import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import PropertyForm from '../components/PropertyForm';

// 家賃を円表示にフォーマットする関数
const formatRent = (amount) =>
  amount.toLocaleString('ja-JP', { style: 'currency', currency: 'JPY' });

export default function PropertiesPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 'add' | 'edit' | null でフォームの表示状態を管理
  const [formMode, setFormMode] = useState(null);
  const [editingProperty, setEditingProperty] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  // 削除中の物件IDを追跡してボタンを無効化する
  const [deletingId, setDeletingId] = useState(null);

  // マウント時に物件一覧を取得
  useEffect(() => {
    fetchProperties();
  }, []);

  // Supabaseから自分の物件一覧を取得（RLSで自動的に自分のデータのみ返る）
  const fetchProperties = async () => {
    setLoading(true);
    setError('');

    const { data, error: fetchError } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError('物件データの取得に失敗しました。');
    } else {
      setProperties(data);
    }

    setLoading(false);
  };

  // 物件を新規登録（INSERT）
  const handleAdd = async (formData) => {
    setSubmitting(true);
    setError('');

    const { error: insertError } = await supabase
      .from('properties')
      .insert({ ...formData, user_id: user.id });

    if (insertError) {
      setError('物件の登録に失敗しました。');
    } else {
      setFormMode(null);
      await fetchProperties();
    }

    setSubmitting(false);
  };

  // 物件情報を更新（UPDATE）
  const handleUpdate = async (formData) => {
    setSubmitting(true);
    setError('');

    const { error: updateError } = await supabase
      .from('properties')
      .update(formData)
      .eq('id', editingProperty.id);

    if (updateError) {
      setError('物件の更新に失敗しました。');
    } else {
      setFormMode(null);
      setEditingProperty(null);
      await fetchProperties();
    }

    setSubmitting(false);
  };

  // 物件を削除（DELETE）
  const handleDelete = async (id) => {
    if (!window.confirm('この物件を削除しますか？この操作は取り消せません。')) return;

    setDeletingId(id);
    setError('');

    const { error: deleteError } = await supabase
      .from('properties')
      .delete()
      .eq('id', id);

    if (deleteError) {
      setError('物件の削除に失敗しました。');
    } else {
      await fetchProperties();
    }

    setDeletingId(null);
  };

  // ログアウト処理
  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  // 編集フォームを開く
  const openEditForm = (property) => {
    setEditingProperty(property);
    setFormMode('edit');
  };

  // フォームを閉じる
  const closeForm = () => {
    setFormMode(null);
    setEditingProperty(null);
  };

  return (
    <div className="properties-wrapper">
      {/* ヘッダー */}
      <header className="properties-header">
        <h1>不動産管理システム</h1>
        <div className="header-right">
          <span className="user-email">{user?.email}</span>
          <button onClick={handleSignOut} className="btn-logout">
            ログアウト
          </button>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="properties-main">
        {/* タイトルと追加ボタン */}
        <div className="page-title-bar">
          <div>
            <h2 className="page-title">物件一覧</h2>
            {!loading && (
              <p className="property-count">全 {properties.length} 件</p>
            )}
          </div>
          <button className="btn-add" onClick={() => setFormMode('add')}>
            ＋ 物件を追加
          </button>
        </div>

        {/* エラーメッセージ */}
        {error && <p className="error-message">{error}</p>}

        {/* ローディング中 */}
        {loading ? (
          <p className="loading-text">読み込み中...</p>
        ) : properties.length === 0 ? (
          /* 物件が0件のときの案内 */
          <div className="empty-state">
            <p>登録された物件はまだありません。</p>
            <p>「物件を追加」ボタンから登録してください。</p>
          </div>
        ) : (
          /* 物件カードグリッド */
          <div className="property-grid">
            {properties.map((property) => (
              <div key={property.id} className="property-card">
                <div className="property-card-header">
                  <h3 className="property-name">{property.name}</h3>
                  <span className="property-type">{property.layout}</span>
                </div>
                <div className="property-card-body">
                  <div className="property-info">
                    <span className="info-label">家賃</span>
                    <span className="property-rent">{formatRent(property.rent)}</span>
                  </div>
                  <div className="property-info">
                    <span className="info-label">エリア</span>
                    <span className="property-area">{property.area}</span>
                  </div>
                  {/* 編集・削除ボタン */}
                  <div className="card-actions">
                    <button
                      className="btn-edit"
                      onClick={() => openEditForm(property)}
                    >
                      編集
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(property.id)}
                      disabled={deletingId === property.id}
                    >
                      {deletingId === property.id ? '削除中...' : '削除'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 新規登録・編集モーダル */}
      {formMode && (
        <PropertyForm
          initialData={formMode === 'edit' ? editingProperty : null}
          onSubmit={formMode === 'edit' ? handleUpdate : handleAdd}
          onCancel={closeForm}
          submitting={submitting}
        />
      )}
    </div>
  );
}
