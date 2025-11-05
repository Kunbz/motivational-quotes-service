# Motivational Quotes Service

![alt text](img/ecs-ai.jpg)

A simple motivational quotes application with:
- React.js frontend (motivational-quotes-frontend)
- FastAPI backend (api) that calls Amazon Bedrock for quote generation
- Terraform-based infrastructure (infrastructure)
- Deployed on AWS Amplify (frontend) and AWS ECS (backend)

Repository layout
- /api — FastAPI backend that proxies requests to Amazon Bedrock
- /motivational-quotes-frontend — React app that consumes the backend API
- /infrastructure — Terraform code for AWS resources (ECR, ECS cluster, IAM, networking, Amplify hosting, etc.)

Tech stack
- Frontend: React, Vite/Create React App, axios or fetch
- Backend: FastAPI, Uvicorn, boto3 or AWS SDK for Python to call Bedrock
- Infra: Terraform (HCL)
- CI/CD / Hosting: AWS Amplify (frontend), AWS ECS (backend), ECR for container images
- AWS services: Bedrock, ECR, ECS, IAM, VPC, ALB, Amplify

Getting started (local)

Prerequisites
- Node.js + npm/yarn
- Python 3.10+
- pip
- Terraform (for infra)
- Docker (for building images, optional)
- AWS CLI configured with credentials and region (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION)

Backend (local)
1. cd api
2. python -m venv .venv && source .venv/bin/activate
3. pip install -r requirements.txt
4. Create a .env (see example below)
5. Run:
    uvicorn main:app --reload --host 0.0.0.0 --port 8000

Frontend (local)
1. cd motivational-quotes-frontend
2. npm install
3. Create a .env (REACT_APP_API_URL pointing at backend)
4. npm run dev or npm start

Environment variables (examples)
- For backend (.env)
  - AWS_REGION=us-west-2
  - AWS_ACCESS_KEY_ID=...
  - AWS_SECRET_ACCESS_KEY=...
  - BEDROCK_MODEL_ID=amazon.titan-embed-text-001  (example — use the model assigned)
  - PORT=8000
- For frontend (.env)
  - REACT_APP_API_URL=http://localhost:8000

Bedrock integration notes
- Backend uses AWS SDK (boto3 or AWS SDK for Python) to call Bedrock model inference APIs.
- Ensure IAM credentials/role have permission for Bedrock model invocation (bedrock:InvokeModel or equivalent).
- Configure region and model id in env; prefer IAM role for production (ECS task role).

Infrastructure & deployment

Terraform
- Navigate to /infrastructure
- Review variables and provide any required secrets via tfvars or environment
- Commands:
  - terraform init
  - terraform plan -out plan.tfplan
  - terraform apply plan.tfplan
- Terraform provisions ECR, ECS cluster, task definitions, ALB, IAM roles, and optionally Amplify resources for the frontend.

Frontend deployment (Amplify)
- Build the React app (npm run build)
- Use Amplify hosting via console or Terraform Amplify module
- Configure the Amplify app to point to the repository or artifact and set REACT_APP_API_URL to the public API endpoint

Backend deployment (ECS)
- Build and push Docker image to ECR (CI pipeline recommended)
- Update task definition to use new image
- ECS service behind ALB provides public endpoint for the frontend
- Use Terraform to manage service, task definition, autoscaling and IAM roles

CI/CD recommendations
- Build and push backend image in pipeline (GitHub Actions, CodeBuild)
- Deploy Terraform infra in pipeline with proper state backend (S3 + DynamoDB locking)
- Use Amplify console or pipeline to deploy frontend automatically on commits

Security
- Never commit AWS credentials or secrets to source control
- Use IAM roles for ECS tasks and Amplify apps
- Use secure parameter stores (AWS SSM Parameter Store or Secrets Manager) for sensitive values
- Enable HTTPS on ALB and configure proper CORS for the API

Troubleshooting
- Check ECS task logs and CloudWatch for backend errors
- Confirm IAM policy allows Bedrock calls
- Verify CORS settings if the frontend cannot call the API

Contact / Next steps
- Add automated tests for the backend and frontend
- Add rate-limiting and caching for Bedrock calls to reduce cost
- Add observability: CloudWatch metrics, tracing, and alerts
