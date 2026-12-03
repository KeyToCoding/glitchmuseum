# Development and distribution

Use Node 24 LTS (baseline) or Node 26 LTS, the bundled npm, and Git. Run `npm ci`, then `npm run dev` for the museum. `npm run build` emits the core and CLI packages plus `apps/web/dist`. See [testing](TESTING.md) for Chromium setup and quality gates.

## Catalog maintenance

Edit case JSON and its paired fixtures together. Increase the revision, build the core and run `node scripts/validate.mjs --stamp`. Review generated fingerprint changes. Regenerate schemas with `npm run schema:write` after the core contract changes. The CLI rebuild assembles its data from catalog sources.

## Pages deployment

Use a public GitHub repository for the free Pages deployment. In Settings → Pages, select GitHub Actions as the source. The workflow builds on pushes to `main`. Dispatch the first deployment manually, then set the repository variable `GLITCHMUSEUM_DEPLOY_ON_PUSH` to `true` if future pushes should publish automatically. The Vite build uses relative assets and the app uses hash routes, so direct exhibit links work within the project path. The workflow supplies the repo identity for GitHub links. The production HTML only loads first-party assets. Preview a production build locally with `npm run preview -w @glitchmuseum/web`.

The workflow's verification job runs the desktop and mobile Playwright suite against the deployment URL. To repeat that check locally, set `GLITCHMUSEUM_PUBLIC_URL` to the verified HTTPS site root and run `npm run test:e2e`. Set the repository variable `GLITCHMUSEUM_SITE_URL` if Pages uses a custom domain and the social card should link to it.

## npm release

The published npm packages are [Core](https://www.npmjs.com/package/glitchmuseum-core), [Spec](https://www.npmjs.com/package/glitchmuseum-spec), and [CLI](https://www.npmjs.com/package/glitchmuseum). Check version availability and owner access before publishing. Build with the full quality gate and run `npm pack --dry-run -w glitchmuseum-core -w glitchmuseum-spec -w glitchmuseum`. Inspect the tarballs and confirm their notices, executable, data, and types. Publish Core, Spec, and then CLI using an npm account allowed to publish each package. The repo's root and the website are private npm workspaces. Confirm registry install and execution in a clean consumer directory after publishing. [Release notes](RELEASE-v0.2.0.md)
