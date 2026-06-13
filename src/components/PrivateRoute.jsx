import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// 未ログインユーザーをログイン画面にリダイレクトするガードコンポーネント
export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  // セッション確認中はローディング表示
  if (loading) {
    return (
      <div className="loading-wrapper">
        <p>読み込み中...</p>
      </div>
    );
  }

  // 未ログインの場合はログイン画面にリダイレクト
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
