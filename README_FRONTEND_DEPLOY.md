BTG Frontend deployment guide

This document describes a minimal workflow to build the frontend Docker image
that runs unit tests, build the production bundle, push the image to ECR, and
deploy the application using the provided CloudFormation template.

1) Build the Docker image locally (runs unit tests during build)

PowerShell (from repository root `BTG_frontend`):

```powershell
# Build
docker build -t btg-frontend:latest .

# Run locally
docker run -p 8080:80 btg-frontend:latest
# Open http://localhost:8080
```

2) Push to ECR

Replace <ACCOUNT>, <REGION>, <REPO_NAME> and <TAG> appropriately.

```powershell
aws ecr get-login-password --region <REGION> | docker login --username AWS --password-stdin <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com
docker tag btg-frontend:latest <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/<REPO_NAME>:<TAG>
docker push <ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/<REPO_NAME>:<TAG>
```

3) Deploy CloudFormation (example)

```powershell
aws cloudformation deploy \
  --template-file infra/cloudformation-frontend.yaml \
  --stack-name btg-frontend-stack \
  --parameter-overrides VpcId=<vpc-id> SubnetIds=<subnet1,subnet2> EcrImageUri=<ACCOUNT>.dkr.ecr.<REGION>.amazonaws.com/<REPO_NAME>:<TAG>
```

Notes and alternatives
- CI: In CI (GitHub Actions) prefer building the image and pushing to ECR from the pipeline.
- S3 alternative: For static hosting you can `ng build` and upload `dist/btg-frontend` to an S3 bucket (with CloudFront). The current template deploys a container-based approach using ECS.
- IAM: CloudFormation above is minimal and may require adding IAM roles and execution policies depending on your AWS account restrictions.
