# Deployment

## Current status

The web interface runs in Docker. Kubernetes manifests are provided as a starting point. The current accounts, booking and payment screens use local demo data. Supabase is configured by project URL, but the hosted database has not been changed. The tutoring migration and email worker are not connected to the interface yet.

## Web

From the repository root, copy .env.example to .env.local and enter the public Supabase publishable key if you want the homepage profile count. Then run

    docker compose --env-file .env.local up --build

Open http://localhost:8080. The web image embeds the public values at build time. Rebuild after changing them.

## Kubernetes

Kubernetes runs the containers on a cluster. You do not need a personal Kubernetes account. For local experiments, enable Kubernetes in Docker Desktop if available, or use a local cluster such as kind. For production, obtain a managed cluster or operate one yourself.

The k8s directory contains a starter deployment and service. Build and publish the web image to a registry your cluster can access, then change the image reference in the deployment to that version. Apply the manifests to your chosen cluster and expose the service through your hosting provider's ingress. Check the active cluster before applying changes.

For a target of 5,000 users, first establish how many will be active simultaneously. Test realistic search, booking and video join traffic. Scale web replicas and database capacity based on measured results. Video capacity depends on the meeting provider. The manifests have not been load tested for 5,000 concurrent users.

See docs/SETUP.md for pending service configuration and mobile plans.
