# Deployment

The live site is https://olivergrudzinski.com, hosted on **AWS Amplify** (the new version, managed with
`aws amplifygen3`). There is no S3 bucket to upload to and no CloudFront distribution to manage.

| | |
|---|---|
| Amplify app | `personal-website`, region `us-east-1` |
| Settings | `amplify.jsonc` in this repo |
| Production | `main`, also at https://personal-website.amplify.app |
| Preview | every other branch and pull request |
| Domains | `olivergrudzinski.com` and `www`, DNS in Route 53 in the same account |
| Plan | free Basic: 100 GB and 1 million requests a month, far above what the site uses. Past that, AWS stops serving the site |
| Backend, environment variables | none |

## How to deploy

**Merging to `main` puts it live automatically**, in under a minute. Before that:

1. Run `npm run lint` and `npm run build`.
2. Push the branch and open its preview, or deploy the current folder to preview:
   `aws amplifygen3 deploy --env preview --region us-east-1`
3. Check the preview, not only `localhost`. The local server cannot catch hosting problems.

Agents: merging, deploying to production, and changing domains, DNS or any AWS setting all affect the live
site. Do them only when Oliver asks in that conversation. Read-only commands are fine.

## Check the live site after every deploy

**Check the content type, not only the status code.**

```bash
for f in images/blob-1-320.avif images/blob-1-320.webp Oliver-Grudzinski-Resume.pdf about; do
  curl -s -o /dev/null -w "%{http_code} %{content_type}  $f\n" "https://olivergrudzinski.com/$f"
done
```

Expect 200 for all four, with `image/avif`, `image/webp`, `application/pdf` and `text/html`.

## Page addresses

React Router needs paths such as `/about` to load `index.html`. `spa_fallback` in `amplify.jsonc` does that for
any path with no file extension. Missing files correctly return 404.

- Do not remove `spa_fallback`. Opening or reloading any page except the homepage would return 404.
- Do not replace it with a rewrite rule that lists file types. The old host had one without `avif` and `pdf`,
  which broke every image and the resume on the live site in December 2026.
- `aws amplifygen3 local init` rewrites `amplify.jsonc` and drops `spa_fallback`. Restore it afterward.

## Useful commands

These need a recent AWS CLI: 2.36.41 does not have `amplifygen3`, 2.44.8 does. Run them from the repo root,
where the app name comes from `amplify.jsonc`, and add `--region us-east-1`.

```bash
aws amplifygen3 deployment list      # recent deploys and their status
aws amplifygen3 logs help            # build and access logs
aws amplifygen3 domain list          # domains and their status
aws amplifygen3 rollback help        # go back to an earlier deployment
```

Reverting the merge on GitHub also works as a rollback.

The `claude-code` AWS user cannot create IAM roles, so it cannot create new Amplify apps. That is intentional.

## The old Amplify app

`Personal_Website` in `us-east-2`, managed with `aws amplify`, hosted the site until December 24, 2026. It is
kept for a while as a fallback and can be deleted once the new one has proven itself. To move the domain back,
follow "If you need to roll back" in the
[AWS guide](https://docs.aws.amazon.com/amplify/latest/userguide/migrate-custom-domain.html). The site is
offline for 5 to 7 minutes when that happens.
