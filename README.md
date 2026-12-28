# Zenn

## 記事の公開とブログへの掲載

`articles/<slug>.md` の Front Matter で `published: true` にするときは、
日本時間の公開日時を `published_at` に指定してください。
日付だけならその日の 0 時、未来の日時なら予約投稿として扱います。
下書き（`published: false`）では省略できます。

```yaml
published: true
published_at: 2026-07-09 22:42
```

[Zenn の公開日時の仕様](https://zenn.dev/zenn/articles/zenn-cli-guide)に合わせ、初回の公開日時を維持します。
Front Matter の同じ項目を複数回指定すると、公開設定を判定する前に検証が失敗します。
手元では次の手順で全記事を検証できます。

```sh
mise exec -- bun install --frozen-lockfile --ignore-scripts
mise exec -- bun scripts/check-articles.mjs
```

[Blog ワークフロー](.github/workflows/blog.yml) は記事の PR で公開日時を検証します。
`main` の記事が変わると、同じ検証を通過した後で [daiksud.me](https://daiksud.me/posts) の再ビルドを依頼します。
予約投稿は公開日時を過ぎた次のビルドで一覧に載ります。
必要に応じて GitHub Actions の「Blog」から `main` を指定して手動実行できます。

Cloudflare Workers Builds の `daiksud-me` の `main` 用 [Deploy Hook](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/) URL は、
このリポジトリの Actions Secret `DAIKSUD_ME_DEPLOY_HOOK` に設定します。
ビルドの完了はワークフローが出力するビルド ID を使って Cloudflare で確認してください。
