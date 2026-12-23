# Deployment

## Local preview

Build and run the frontend with Docker Compose. The image serves the Vite production build using Nginx.

    docker compose up --build

The Compose preview is available on port 8080.

## Kubernetes

k8s/web.yaml defines two frontend replicas and an internal Service. Publish the image to a registry accessible by your cluster and replace the local image name in the manifest. The manifest does not provision a cluster or public hostname.

## Supabase

The configured project URL is https://bsfxsyuljkkwabkzxtvi.supabase.co. Supply the public publishable key in VITE_SUPABASE_PUBLISHABLE_KEY when building. The homepage count uses the existing teacher_profiles table. The migration under supabase/migrations has not been applied by this work.

## Before production

- Connect account, educator, search and meeting data to a shared backend.
- Integrate the payment provider and record confirmed payments centrally before making paid features available.
- Connect Google Meet scheduling and implement participant access through the chosen meeting workflow.
- Configure an email delivery provider and send notifications for account, payment, meeting and other relevant events. The current email links open drafts only.
- Test the complete flows across separate accounts and devices.
- Load-test realistic search, booking and payment traffic before sizing infrastructure for 5,000 users. Registered and simultaneous users have different capacity requirements.
