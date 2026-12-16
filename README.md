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

## Cloudflare Workers での公開

Workers Builds では、次の設定で Vite の `dist` を静的配信し、`/api` と `/api/*` だけを Hono Worker に渡します。存在しない画面 URL も SPA の `index.html` へ戻るため、記事詳細を直接開けます。

```bash
npm ci
npm run build
npx wrangler deploy
```

公開 Worker はビルド時に `content/articles` の MDX を検証して Worker コードへ埋め込みます。MDX や記事 JSON は `dist` に配置しません。公開 API は記事一覧、検索、カテゴリ、記事詳細、天気だけを提供します。`POST /api/articles` と `PUT /api/articles/:id` は、Worker の環境変数にトークンがあっても常に `403 EDITOR_DISABLED` です。

公開ビルドではログイン・編集者画面を開けません。記事の投稿や更新を行うときは、ローカルで `npm run dev` を使い、Node の `YAHHOO_EDITOR_TOKEN` とローカル MDX を利用してください。

## 画面の使い方

開発サーバーを起動したら、以下の URL で読者向け画面と編集画面を確認できます。

| URL | 内容 |
| --- | --- |
| `/` | ホーム。おすすめと新着の記事を表示 |
| `/articles` | 記事検索。キーワード、カテゴリ、公式情報で絞り込み |
| `/articles?view=map` | 地図検索。山のピンを選び、その場所の記事を開く |
| `/categories/season` | カテゴリの記事一覧。`season` はカテゴリ ID に置き換え可能 |
| `/articles/:articleId` | 記事詳細。保存、天気、関連記事を表示 |
| `/bookmarks` | この端末で保存した記事 |
| `/login` | 編集トークンの入力 |
| `/admin` | 記事管理、新規投稿、記事編集 |

見た目の季節は URL の `season` で指定できます。`spring`、`summer`、`autumn`、`winter` が使えます。たとえば <http://localhost:5173/?season=autumn> は秋の配色です。指定がない場合は、日本時間の現在月から選びます。

記事カードと詳細画面の「保存」、または「やっほー！」の状態は、ブラウザのこの端末だけに保存されます。アカウント間の同期やサーバーへの送信は行いません。ブラウザのサイトデータを削除すると失われます。

開発用サンプル記事は、記事ごとに用意したローカル SVG イラストを表示します。記事の `thumbnail` に実画像の URL またはサイト内パスを設定すると、その画像を優先して表示します。画像を取得できない場合はイラストへ戻ります。実画像には `photoCredit` を登録してください。

記事のタイトル、山名、タグを検索できます。山の読み仮名や都道府県名をタグに入れると、「ようていざん」「ヨウテイザン」「北海道」などでも探せます。「一覧」と「地図」を切り替えても検索条件は保持されます。

地図には緯度・経度のある記事だけが表示され、同じ地点の記事は1つのピンにまとまります。広域表示では近くの山が丸い数字にまとまり、選ぶとその範囲を拡大します。地図の下で山名を選ぶこともできます。背景地図は[国土地理院の地理院タイル](https://maps.gsi.go.jp/development/ichiran.html)を利用します。

記事末尾の「やっほー！」を押すと山からこだまが返ります。記事ごとに「山頂からひとこと」を指定するには、本文に `> 山頂からひとこと 今日の一枚、どの景色を選びますか？` のように独立した段落を入れてください。

### 編集者向け

`/login` で編集トークンを入力すると、投稿と編集を行えます。トークンは実行中のメモリだけに保持し、ブラウザの保存領域には記録しません。公開または更新を実行した時点で、サーバーが `YAHHOO_EDITOR_TOKEN` と照合します。

編集画面の「下書き保存」は入力内容をこのブラウザだけに保存し、公開しません。下書きは共有・同期されず、公開済み記事を削除する機能もまだありません。

## 利用できるコマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | フロントエンドと API を開発モードで起動 |
| `npm run check` | TypeScript の型検査 |
| `npm run build` | 型検査とフロントエンドの本番ビルド |
| `npm test` | API、MDX 永続化、天気サービスのテスト |
| `npm run preview` | ビルド済みフロントエンドを確認 |
| `npm run api` | Hono API だけを起動 |

## 変更の検証

画面やAPIを変更した後は、少なくとも次を実行します。

```bash
npm run check
npm test
npm run build
```

`npm run check` は型の整合性、`npm test` は記事フォーム・本文表示・APIなどの自動テスト、`npm run build` は本番用のフロントエンドを作れるかを確認します。続けて `npm run dev` を起動し、上記の画面URLで検索、保存、記事詳細、編集者ログインと投稿・更新の流れを確認してください。

Cloudflare Worker と静的アセットをローカルで本番同様に確認する場合は、以下を実行します。

```bash
npm run build
npx wrangler dev --local
```

Workers では `wrangler.jsonc` が Vite の `dist` と同一オリジンの `/api` を接続するため、別の API 公開 URL やリバースプロキシは不要です。ローカルで投稿・更新も確認したい場合は、`npm run dev` を使ってください。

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

## 記事データと API

記事は `content/articles/<id>.mdx` に1記事ずつ保存します。別の永続ボリュームを使う場合は、サーバーだけに `YAHHOO_ARTICLES_DIR` を設定してください。

現在の `content/articles` には7カテゴリ、合計200件のサンプル記事があります。このうち121件は地図上の118地点から探せます。サンプル記事は登山道の現況や安全情報として扱いません。

全国の山を取り上げた `peak-*.mdx` の108件は、[国土地理院「日本の主な山岳標高」](https://www.gsi.go.jp/kihonjohochousa/kihonjohochousa41139.html)の2026年3月31日版CSVをもとに山名、位置、標高を記載しています。ファイル名の数字は同版CSVの連番です。地図のピンは山頂などの位置を示します。

MDX は YAML front matter と本文文字列を保存するための形式です。サーバーは MDX、JavaScript、JSX を評価しません。クライアントで本文を表示する際も、信頼できない HTML として扱い、Markdown を安全にエスケープまたはサニタイズしてください。

```md
---
id: fuji-sunrise
title: 朝の景色を計画する
category: season
publishedAt: '2026-12-09T09:00:00+09:00'
thumbnail: /images/fuji-sunrise.jpg
photoCredit: 撮影者名
isSatire: false
mountain:
  name: 富士山
  latitude: 35.3606
  longitude: 138.7274
  elevationMeters: 3776
difficulty: intermediate
durationMinutes: 420
bestSeason: 7月〜9月
author: 編集部
source:
  label: editorial
tags: [日の出, 夏山]
---

本文は Markdown の文字列として保存します。
```

必須項目は `id`、`title`、`category`、`publishedAt`、`thumbnail`、`photoCredit`、`isSatire`、本文です。`id` は小文字の kebab-case で、ファイル名と一致させます。カテゴリは `condition`、`season`、`beginner`、`meal`、`gear`、`after-hike`、`rumor` です。

`mountain` は山名だけでも登録できます。緯度と経度を登録すると天気 API を利用できます。`source.label` は `official`、`experience`、`editorial` のいずれかで、省略時は `editorial` です。`official` の記事には HTTPS の出典 URL が必要です。`isSafetyNotice: true` の記事は `official` を使います。

| エンドポイント | 内容 |
| --- | --- |
| `GET /api/health` | API の稼働確認 |
| `GET /api/categories` | 7カテゴリ |
| `GET /api/articles?category=season&q=富士` | 記事一覧。本文は返しません |
| `GET /api/articles/:id` | 記事詳細。本文を含みます |
| `GET /api/articles/:id/weather` | 座標を持つ記事の天気。座標なしは `422`、天気提供元の利用不可は `503` |
| `POST /api/articles` | 記事を作成（ローカルのみ） |
| `PUT /api/articles/:id` | 記事を全体更新（ローカルのみ） |

成功時のレスポンスは順に `{ categories }`、`{ articles }`、`{ article }`、`{ articleId, weather }` です。`POST` と `PUT` の JSON は、上記 front matter のフィールドに `body` 文字列を加えた形で送ります。天気レスポンスの `attribution.providerUrl` と `attribution.licenseUrl` は天気カードのそばに表示し、日時は `Asia/Tokyo` として扱います。

エラー形式は `{ "error": { "code": "...", "message": "..." } }` です。`PUT` は記事の全項目を置き換える更新です。同一 Node プロセス内では書き込みを直列化し、最後に完了した更新が保存されます。公開サイトには、変更した MDX を含めて再ビルド・デプロイした時点で反映されます。

ローカルの Node サーバーでは、環境変数 `YAHHOO_EDITOR_TOKEN` を設定し、`Authorization: Bearer <token>` を送った場合だけ記事を作成・更新できます。トークン未設定のローカル環境と公開 Worker では、編集 API は `403 EDITOR_DISABLED` を返します。トークンや `.env` はクライアント側に置かず、コミットもしません。
