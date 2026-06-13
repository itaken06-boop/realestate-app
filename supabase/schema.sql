-- ===================================================
-- 不動産管理アプリ用テーブル定義
-- Supabase ダッシュボードの SQL エディタで実行してください
-- ===================================================

-- propertiesテーブル作成
CREATE TABLE IF NOT EXISTS properties (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT        NOT NULL,
  rent       INTEGER     NOT NULL CHECK (rent >= 0),
  area       TEXT        NOT NULL,
  layout     TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS（行レベルセキュリティ）を有効化
-- これにより、ポリシーで許可された操作のみが実行できるようになる
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- 自分が登録した物件のみ取得できるポリシー
CREATE POLICY "自分の物件のみ取得可能"
  ON properties
  FOR SELECT
  USING (auth.uid() = user_id);

-- 自分のuser_idを持つ行のみ挿入できるポリシー（他人のuser_idは使えない）
CREATE POLICY "自分の物件のみ登録可能"
  ON properties
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 自分が登録した物件のみ更新できるポリシー
CREATE POLICY "自分の物件のみ更新可能"
  ON properties
  FOR UPDATE
  USING (auth.uid() = user_id);

-- 自分が登録した物件のみ削除できるポリシー
CREATE POLICY "自分の物件のみ削除可能"
  ON properties
  FOR DELETE
  USING (auth.uid() = user_id);
