# ZEUS — Deployment & Custom Domain (`shrenish.is-a.dev`) Guide

## 1. Repository Roles
- **Primary Application Repository**: `https://github.com/Shrenish/ZEUS-Portfolio` — Next.js, TypeScript, React Three Fiber 3D portfolio hosted on Vercel.
- **Domain Registration Fork**: `https://github.com/Shrenish/Custom-domain` (fork of `https://github.com/is-a-dev/register`) — used solely for registering `shrenish.is-a.dev`.

## 2. Verified Vercel Production Deployment
- **Vercel Project**: `zeus-portfolio`
- **Production URL**: `https://shrenish-portfolio-delta.vercel.app`
- **Status**: `READY` (Deployment Protection: `vercel_authentication`)
- **Production Branch**: `main`

## 3. Notification Automation
### Native Vercel Notifications (Email / Dashboard / Push)
1. Open the Vercel Dashboard → **zeus-portfolio** → **Settings** → **Notifications**.
2. Enable **Deployment Ready** for Production deployments (Email / Dashboard / Push).

### GitHub Actions Workflow
- **File**: `.github/workflows/production-deployment-notification.yml`
- **Trigger**: `deployment_status` (runs only when `state == 'success'` and `environment == 'Production'`; ignores Preview deployments) + `workflow_dispatch` for manual testing.
- **Actions**: Performs an HTTP health check against the deployment URL and writes a **ZEUS PRODUCTION DEPLOYMENT SUCCESSFUL** summary to `$GITHUB_STEP_SUMMARY`.

## 4. `shrenish.is-a.dev` Manual Registration Checklist
1. In Vercel Dashboard → **zeus-portfolio** → **Settings** → **Domains**, add `shrenish.is-a.dev`.
2. Disable the `www` redirect if not needed and select manual DNS configuration.
3. Copy the exact DNS record (`A` or `CNAME`) and `TXT` ownership verification value assigned by Vercel.
4. In your `Shrenish/Custom-domain` fork, follow `https://docs.is-a.dev/guides/vercel/` to create `domains/shrenish.json` manually (do not use AI to generate the PR, per `is-a-dev/register` policy) and open a Pull Request to `is-a-dev/register`.
