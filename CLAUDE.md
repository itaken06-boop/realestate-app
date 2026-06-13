# 不動産管理アプリ

Supabase認証・CRUD機能付きの不動産管理Webアプリ。

## 技術スタック

| 種別 | 採用技術 |
|------|----------|
| フロントエンド | React 19 + Vite 8 |
| 認証・DB | Supabase (@supabase/supabase-js v2) |
| ルーティング | React Router DOM v7 |
| デプロイ | Vercel |

## 開発コマンド

```bash
npm run dev      # 開発サーバー起動
npm run build    # プロダクションビルド
npm run preview  # ビルド結果をローカルで確認
```

## 環境変数

`.env` ファイルをプロジェクトルートに作成し、以下を設定する（`.gitignore` 済み）。

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
```

Vercel にデプロイする場合は、ダッシュボードの **Settings → Environment Variables** で同じキーを設定する。

## ファイル構成

```
src/
├── lib/
│   └── supabase.js             # Supabaseクライアント初期化
├── contexts/
│   └── AuthContext.jsx         # 認証状態管理（signUp / signIn / signOut）
├── components/
│   ├── PrivateRoute.jsx        # 未ログイン時にログイン画面へリダイレクト
│   └── PropertyForm.jsx        # 物件の新規登録・編集モーダルフォーム
├── pages/
│   ├── LoginPage.jsx           # ログイン画面
│   ├── RegisterPage.jsx        # 会員登録画面
│   └── PropertiesPage.jsx      # 物件一覧（CRUD操作）
├── App.jsx                     # ルーティング定義
└── index.css                   # グローバルスタイル

supabase/
└── schema.sql                  # テーブル定義・RLSポリシー（Supabaseで実行）

vercel.json                     # SPAルーティング設定（全URLをindex.htmlに転送）
```

## ルーティング

| パス | コンポーネント | 認証要否 |
|------|----------------|----------|
| `/` | → `/login` にリダイレクト | 不要 |
| `/login` | LoginPage | 不要 |
| `/register` | RegisterPage | 不要 |
| `/properties` | PropertiesPage | **必要**（PrivateRouteで保護） |

## Supabase セットアップ

### テーブル作成

Supabase ダッシュボードの **SQL Editor** で `supabase/schema.sql` を実行する。

```sql
-- propertiesテーブル（主要カラム）
id         UUID        PRIMARY KEY DEFAULT gen_random_uuid()
user_id    UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE
name       TEXT        NOT NULL          -- 物件名
rent       INTEGER     NOT NULL          -- 家賃（円）
area       TEXT        NOT NULL          -- エリア名
layout     TEXT        NOT NULL          -- 間取り（例：1LDK）
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

### RLS（行レベルセキュリティ）

RLSを有効化した上で、以下の4ポリシーを設定済み。  
**ログインユーザーは自分が登録した物件のみ操作できる。**

| 操作 | ポリシー条件 |
|------|--------------|
| SELECT | `auth.uid() = user_id` |
| INSERT | `auth.uid() = user_id` |
| UPDATE | `auth.uid() = user_id` |
| DELETE | `auth.uid() = user_id` |

## 物件CRUD

| 操作 | Supabaseメソッド | トリガー |
|------|-----------------|----------|
| 一覧取得 | `.select('*').order('created_at', { ascending: false })` | ページ読み込み時 |
| 新規登録 | `.insert({ ...formData, user_id: user.id })` | 「＋ 物件を追加」→ フォーム送信 |
| 編集 | `.update(formData).eq('id', id)` | カードの「編集」→ フォーム送信 |
| 削除 | `.delete().eq('id', id)` | カードの「削除」→ 確認ダイアログ |

## デプロイ（Vercel）

1. GitHub リポジトリを Vercel にインポート
2. **Settings → Environment Variables** で `VITE_SUPABASE_URL` と `VITE_SUPABASE_PUBLISHABLE_KEY` を設定
3. デプロイ実行（`npm run build` が自動で走る）

`vercel.json` の `rewrites` 設定により、`/properties` などの直接URLアクセスでも `index.html` が返りReact Routerが動作する。

## 注意事項

- `tslib` は `@supabase/supabase-js` v2 と Vite 8 の互換性のために必要（依存関係に含まれている）
- Supabase の Email Confirmation が有効な場合、会員登録後に確認メールが送信される。無効にすると登録直後にログイン状態になる
