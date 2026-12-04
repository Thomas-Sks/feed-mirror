#!/usr/bin/env bash
# Build the image, push it to Lightsail and deploy it. Rooms in memory are reset by a deploy.
set -euo pipefail
REGION=eu-north-1
SERVICE=feed-mirror
export PATH="$HOME/.local/bin:$PATH"
docker build -t feed-mirror:latest .
IMAGE=$(aws lightsail push-container-image --region "$REGION" --service-name "$SERVICE" --label app --image feed-mirror:latest | grep -o ':feed-mirror\.app\.[0-9]*' | tail -1)
echo "pushed $IMAGE"
sed "s|\"image\": \"[^\"]*\"|\"image\": \"$IMAGE\"|" deploy/lightsail.json > /tmp/fm-deploy.json
aws lightsail create-container-service-deployment --region "$REGION" --service-name "$SERVICE" --cli-input-json file:///tmp/fm-deploy.json --query 'containerService.state' --output text
for i in $(seq 1 60); do
  s=$(aws lightsail get-container-services --region "$REGION" --service-name "$SERVICE" --query "containerServices[0].[state,currentDeployment.containers.app.image]" --output text)
  echo "$s"; case "$s" in RUNNING*"$IMAGE"*) break;; esac; sleep 15
done
aws lightsail get-container-services --region "$REGION" --service-name "$SERVICE" --query 'containerServices[0].url' --output text
