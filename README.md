# RepPilot

筋トレ初心者がジムで迷わず「次へ」を押すだけで、その日のメニューを完遂できる個人用トレーニング支援Webアプリです。バックエンドや生成AIを使わず、端末内の記録から安全側のルールで次回重量を提案します。

## 主な機能

- 正常完了した履歴に基づくA/Bメニュー自動切替
- 1種目・1セットずつ案内するフルスクリーンのNEXT方式
- 回数ステッパー、90秒休憩、自動タイマー、中断・再開
- 12回×3セットとフォーム評価に基づく次回重量提案
- 推奨理由を確認できる「なぜこの重量？」
- 履歴、総負荷量、推定1RM、自己ベスト、重量・体重グラフ
- 体重・タンパク質簡易記録、週2〜3回の目標、レベル・称号
- マシン使い方ガイド、種目別設定、確認付きデータリセット
- PWA、オフライン起動、GitHub Pages自動デプロイ

## 使用技術

React / TypeScript / Vite / React Router / date-fns / Recharts / vite-plugin-pwa / Vitest

## ローカル開発

Node.js 20以降を用意し、PowerShellでは以下を実行します。

```powershell
npm.cmd install
npm.cmd run dev
```

テストと本番ビルド：

```powershell
npm.cmd run test
npm.cmd run lint
npm.cmd run build
```

## GitHub Pages公開

`.github/workflows/deploy.yml` が `main` へのpushでテスト・ビルド・公開を実行します。GitHubリポジトリの **Settings → Pages → Source** を **GitHub Actions** にしてください。

workflowはリポジトリ名から `VITE_BASE_PATH` を自動設定します。ローカルで別の公開パスを試す場合は次のように指定できます。

```powershell
$env:VITE_BASE_PATH='/your-repository-name/'
npm.cmd run build
```

ルーティングは `HashRouter` のため、GitHub Pagesでサブ画面を再読み込みしても404になりません。

## 保存データ

データはブラウザの `localStorage` のみに保存され、サーバーへ送信されません。主要データは `{ version, data }` 形式で保存し、破損したキーだけを初期値へ戻します。

- `reppilot.settings.v1`
- `reppilot.profile.v1`
- `reppilot.workouts.v1`
- `reppilot.activeWorkout.v1`
- `reppilot.bodyWeight.v1`
- `reppilot.protein.v1`
- `reppilot.exerciseProgress.v1`
- `reppilot.achievements.v1`

ブラウザのサイトデータを削除すると記録も消えます。端末間同期はありません。

## PWA

本番ビルドではService Workerとmanifestが生成されます。公開URLを一度開くとホーム画面への追加ができ、読み込み済みの静的アセットでオフライン起動できます。ブラウザの自動再生・振動制限により、休憩終了音やバイブレーションが動作しない場合があります。

## マシン画像の差し替え

次のパスへ同名のWebP画像を配置してください。画像がない場合は崩れずにプレースホルダーを表示します。

```text
public/images/exercises/
  leg-press.webp
  chest-press.webp
  lat-pulldown.webp
  seated-row.webp
  shoulder-press.webp
  arm-curl.webp
  abdominal.webp
```

## 安全面

重量提案は記録に基づく目安です。痛みや強い違和感がある場合はトレーニングを中止してください。
