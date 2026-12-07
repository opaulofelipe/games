#!/usr/bin/env bash
# Run once in Google Cloud Shell, signed in as the project owner.
set -euo pipefail
PROJECT='cinemabattle-6ecc7'
EXPECTED_NUMBER='53330754604'
POOL='github-games'
PROVIDER='github'
SA_ID='github-rules-deployer'
SA="$SA_ID@$PROJECT.iam.gserviceaccount.com"
NUMBER="$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')"
if [[ "$NUMBER" != "$EXPECTED_NUMBER" ]]; then echo 'Unexpected project number; stopping.' >&2; exit 1; fi
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebaserules.googleapis.com --project="$PROJECT"
if ! gcloud iam service-accounts describe "$SA" --project="$PROJECT" >/dev/null 2>&1; then
  gcloud iam service-accounts create "$SA_ID" --project="$PROJECT" --display-name='GitHub Actions - Firebase rules'
fi
gcloud projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$SA" --role='roles/firebaserules.admin' --condition=None
if ! gcloud iam workload-identity-pools describe "$POOL" --project="$PROJECT" --location=global >/dev/null 2>&1; then
  gcloud iam workload-identity-pools create "$POOL" --project="$PROJECT" --location=global --display-name='GitHub Games'
fi
MAPPING='google.subject=assertion.sub,attribute.repository_id=assertion.repository_id,attribute.repository_owner_id=assertion.repository_owner_id,attribute.ref=assertion.ref,attribute.workflow_ref=assertion.workflow_ref'
CONDITION="assertion.repository_owner_id == '80161893' && assertion.repository_id == '1487507759' && assertion.ref == 'refs/heads/main' && assertion.workflow_ref == 'opaulofelipe/games/.github/workflows/firebase-rules.yml@refs/heads/main'"
if ! gcloud iam workload-identity-pools providers describe "$PROVIDER" --project="$PROJECT" --location=global --workload-identity-pool="$POOL" >/dev/null 2>&1; then
  gcloud iam workload-identity-pools providers create-oidc "$PROVIDER" --project="$PROJECT" --location=global --workload-identity-pool="$POOL" --display-name='GitHub Actions' --issuer-uri='https://token.actions.githubusercontent.com' --attribute-mapping="$MAPPING" --attribute-condition="$CONDITION"
else
  gcloud iam workload-identity-pools providers update-oidc "$PROVIDER" --project="$PROJECT" --location=global --workload-identity-pool="$POOL" --attribute-mapping="$MAPPING" --attribute-condition="$CONDITION"
fi
gcloud iam service-accounts add-iam-policy-binding "$SA" --project="$PROJECT" --role='roles/iam.workloadIdentityUser' --member="principalSet://iam.googleapis.com/projects/$NUMBER/locations/global/workloadIdentityPools/$POOL/attribute.repository_id/1487507759" --condition=None
echo 'Autorização concluída. Execute Publicar regras do Firebase no GitHub Actions.'
