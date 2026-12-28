# Backup backend on AWS

Runs the same audit API as Vercel and Netlify on AWS Lambda. The Cloudflare router uses it as a **standby**: only when every main server is busy or down. After the setup below, each push to `main` updates it.

There are no AWS access keys to store. GitHub gets a login that lasts up to an hour, only for this repository's `main` branch, and it can change only this backend.

## Cost

Lambda charges for the seconds it runs, so an unused backup costs almost nothing. AWS includes 1 million requests and 400,000 GB-seconds a month; at this size that is about 3,700 one-minute audits. Storing up to three images is billed separately and is usually a few cents a month. Check current prices for [Lambda](https://aws.amazon.com/lambda/pricing/) and [ECR](https://aws.amazon.com/ecr/pricing/).

The setup sends an email at half of the monthly amount you choose, and when AWS expects you to go over it. **It warns you; it does not stop spending.**

## Set it up once

1. **Create an AWS account** at <https://aws.amazon.com>, turn on two-step sign-in for it, and choose a region, for example `us-east-1`.
2. **Run the setup.** In the AWS console open CloudFormation > Create stack > Upload a template file, and choose `deploy/aws/setup.yaml`. Name it `sightline-setup`, enter your email, accept the notice about IAM resources, and create it.
3. **Copy the stack's Outputs to GitHub**, under Settings > Secrets and variables > Actions > **Variables**:

   | Variable | Output |
   | --- | --- |
   | `AWS_REGION` | `Region` |
   | `AWS_RUN_ROLE_ARN` | `RunRoleArn` |
   | `AWS_DEPLOY_ROLE_ARN` | `DeployRoleArn`. Add this one last: it turns the deploy on |

4. **Add the secrets** on the same page, under **Secrets**:

   | Secret | Value |
   | --- | --- |
   | `SIGHTLINE_ORIGIN_SECRET` | Required. The same value as on Vercel, Netlify and the Worker's `ORIGIN_SECRET` |
   | `INTELLIGENCE_TOKEN`, `APIFY_TOKEN`, `GOOGLE_PSI_API_KEY` | Optional. The same values as on the other servers, so those tools also work on the backup |

5. **Deploy.** GitHub > Actions > Deploy AWS backup API > Run workflow. Its summary shows the backend's address.
6. **Connect it.** Add the address to `BACKENDS` in `deploy/cloudflare/wrangler.jsonc`, without a slash at the end:

   ```json
   { "name": "aws", "url": "https://YOUR-ID.lambda-url.us-east-1.on.aws", "weight": 1, "maxInFlight": 3, "standby": true }
   ```

## Good to know

- The first request after a quiet period waits a few seconds while Lambda starts. The router allows a standby 10 seconds (`STANDBY_HEALTH_TIMEOUT_MS`).
- The address is public, like the other replicas. Everything except `/healthz` needs the origin secret.
- Google Search Console sign-in is not configured here, so it is unavailable while only the backup is running.
- `/healthz` on the main site does not count standbys. Open the backup's own `/healthz` to check it.
- `maxInFlight: 3` limits how much the router sends. New AWS accounts also have a low limit on simultaneous runs.

## Remove it

Take the `aws` entry out of `BACKENDS` and deploy the Worker. Delete the GitHub variable `AWS_DEPLOY_ROLE_ARN`. Then delete the `sightline-backend` stack, and after it `sightline-setup`.
