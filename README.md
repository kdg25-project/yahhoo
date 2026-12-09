# やっほー

週末に登る山を見つけるための、山好き向けニュースアプリです。React の画面と Hono の API を一つの npm プロジェクトで動かします。

## 必要な環境

- Node.js 24 以上
- npm

## 起動

```bash
npm ci
npm run dev
```

- フロントエンドは <http://localhost:5173>
- API の動作確認は <http://localhost:5173/api/health>

`npm run dev` は Vite と Hono を同時に起動します。Vite が `/api` を `http://localhost:8787` の Hono に転送するため、ブラウザ側は同じオリジンの `/api/*` を呼び出せます。

5173 がすでに使われている場合、Vite は別のポートを選びます。ターミナルに表示された Local URL を開いてください。

## 利用できるコマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | フロントエンドと API を開発モードで起動 |
| `npm run check` | TypeScript の型検査 |
| `npm run build` | 型検査とフロントエンドの本番ビルド |
| `npm run preview` | ビルド済みフロントエンドを確認 |
| `npm run api` | Hono API だけを起動 |

本番ビルドの確認は、別々のターミナルで以下を実行します。

```bash
npm run build
npm run api
npm run preview
```

`npm run preview` は静的フロントエンドと `/api` の開発用プロキシを、`npm run api` は `http://localhost:8787` の API を提供します。プレビュー中のヘルスチェックは <http://localhost:4173/api/health> です。デプロイ時はフロントエンドから API の公開 URL を設定するか、リバースプロキシで `/api` を Hono に接続してください。

## チームでの進め方

1. `main` は統合用ブランチです。直接作業せず、担当ごとに `feature/記事一覧` のようなトピックブランチを作ります。
2. 作業前に `git pull origin main` を行い、完了時は `npm run check` と `npm run build` を実行します。
3. 変更を push したら `main` 宛ての Pull Request を作り、レビュー後に統合します。
4. `.env`、API キー、`node_modules` はコミットしません。開発用の値は `.env.example` に項目名だけを残します。

## 構成

```text
src/
├── routes/       TanStack Router のファイルベースルート
├── main.tsx      React のエントリーポイント
├── router.tsx    Router の生成済みルートツリー登録
└── server.ts     Hono API
```

TanStack Router の Vite プラグインが `src/routeTree.gen.ts` を自動生成します。生成ファイルはリポジトリに含め、クリーンな環境でも型検査できるようにします。

## 次に追加する機能

- 記事データの一覧・詳細表示
- 7カテゴリの切り替えと検索
- 山の天気、出典、公開日、ネタ記事ラベルの表示
