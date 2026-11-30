#!/usr/bin/env bash
# The Asesor's models on Microsoft Foundry (P-30, ADR-056), with the Azure CLI,
# from a trusted machine signed in with `az login` to the subscription that
# pays for them. Every step checks before it writes, so it is safe to repeat.
#
#   ./scripts/asesor-foundry-provision.sh <resource-group> <account> [location]
#   ./scripts/asesor-foundry-provision.sh <resource-group> <account> [location] \
#       --simular   "<legal entity>" <industry> <country>
#   ./scripts/asesor-foundry-provision.sh <resource-group> <account> [location] \
#       --desplegar "<legal entity>" <industry> <country>
#
#   location  defaults to eastus2 (inside the US Data Zone)
#   industry  technology | finance | healthcare | education | retail |
#             manufacturing | government | media | other
#   country   two capital letters, for example MX
#
# With no flag it makes only what costs nothing and accepts nothing:
#   - the resource group, tagged app=<APP> so Cost Management's tag inheritance
#     splits the bill by project (APP defaults to the resource group's name);
#   - the Foundry resource (AIServices, S0) and its project, with the same tag;
#   and prints the Claude quota Microsoft has granted the subscription.
#
# `--simular` also prints each deployment it would create, and sends nothing.
#
# `--desplegar` CREATES THE DEPLOYMENTS, AND THAT ACCEPTS THE AZURE MARKETPLACE
# OFFER FOR ANTHROPIC CLAUDE on the subscription's behalf, under the legal
# entity, industry and country given. Someone entitled to accept it runs this,
# once. Each deployment is version 2 (Hosted on Azure), US Data Zone Standard,
# with no automatic version change: the hosting option is what the aviso de
# privacidad names, so it must not move by itself. A model with no quota yet is
# skipped and reported; run the script again once Microsoft grants it.
#
# Quota belongs to the subscription, not to this resource: every project in the
# subscription draws from the same pool. A deployment takes CAPACIDAD thousand
# tokens per minute, by default half of what is still free, so a second project
# keeps room.
#
#   MODELOS    deployments to make; default "claude-haiku-5-5 claude-sonnet-5-5"
#   CAPACIDAD  thousand tokens per minute for each; default half of the free quota
#   APP        value of the `app` cost tag; default the resource group's name
#
# The key is never printed.
set -euo pipefail

RG="${1:?resource group}"
ACCOUNT="${2:?Foundry resource name}"
shift 2
LOCATION=eastus2
if [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; then
  LOCATION="$1"
  shift
fi
MODE="${1:-}"
ORG="${2:-}"
INDUSTRY="${3:-}"
COUNTRY="${4:-}"
APP="${APP:-$RG}"
MODELOS="${MODELOS:-claude-haiku-5-5 claude-sonnet-5-5}"
PROJECT="$ACCOUNT-project"
VERSION=2
SKU=DataZoneStandard
API=2025-10-01-preview
HOST="https://$ACCOUNT.services.ai.azure.com"

case "$MODE" in
  '' | --simular | --desplegar) ;;
  *) echo "unknown flag: $MODE" >&2; exit 2 ;;
esac
if [ -n "$MODE" ]; then
  [ -n "$ORG" ] || { echo "the legal entity's name is required" >&2; exit 2; }
  case "$INDUSTRY" in
    technology | finance | healthcare | education | retail | manufacturing | government | media | other) ;;
    *) echo "industry must be one of the nine values in this script's header" >&2; exit 2 ;;
  esac
  case "$COUNTRY" in
    [A-Z][A-Z]) ;;
    *) echo "country must be two capital letters, for example MX" >&2; exit 2 ;;
  esac
fi

SUB="$(az account show --query id -o tsv)"
ARM="https://management.azure.com/subscriptions/$SUB/resourceGroups/$RG/providers/Microsoft.CognitiveServices/accounts/$ACCOUNT"

if [ "$(az group exists -n "$RG")" != true ]; then
  az group create -n "$RG" -l "$LOCATION" --tags "app=$APP" --output none
fi
echo "resource group $RG ready"

if ! az cognitiveservices account show -g "$RG" -n "$ACCOUNT" --output none 2>/dev/null; then
  az cognitiveservices account create -g "$RG" -n "$ACCOUNT" -l "$LOCATION" \
    --kind AIServices --sku S0 --custom-domain "$ACCOUNT" \
    --allow-project-management true --tags "app=$APP" --output none
fi
if ! az cognitiveservices account project show -g "$RG" --name "$ACCOUNT" \
  --project-name "$PROJECT" --output none 2>/dev/null; then
  az cognitiveservices account project create -g "$RG" --name "$ACCOUNT" \
    --project-name "$PROJECT" -l "$LOCATION" --output none
fi
for id in "$ARM" "$ARM/projects/$PROJECT"; do
  az tag update --resource-id "${id#https://management.azure.com}" --operation Merge \
    --tags "app=$APP" --output none
done
echo "Foundry resource $ACCOUNT and project $PROJECT ready in $LOCATION, tagged app=$APP"

# Free quota for one model, in thousands of tokens per minute; 0 when none is granted.
libre() {
  az cognitiveservices usage list -l "$LOCATION" \
    --query "[?name.value=='AIServices.$SKU.$1.Azure'] | [0].[limit, currentValue]" -o tsv |
    awk 'NF == 2 { printf "%d\n", $1 - $2; found = 1 } END { if (!found) print 0 }'
}

desplegado() {
  az cognitiveservices account deployment show -g "$RG" -n "$ACCOUNT" \
    --deployment-name "$1" --query properties.provisioningState -o tsv 2>/dev/null || true
}

echo "Claude quota in the US Data Zone (thousand tokens per minute, free):"
for m in $MODELOS; do
  echo "  $m: $(libre "$m")"
done

if [ -n "$MODE" ]; then
  ESC="${ORG//\\/\\\\}"
  ESC="${ESC//\"/\\\"}"
  BODY="$(mktemp)"
  trap 'rm -f "$BODY"' EXIT
  PENDIENTES=""
  for m in $MODELOS; do
    if [ "$(desplegado "$m")" = Succeeded ]; then
      echo "$m: already deployed"
      continue
    fi
    FREE="$(libre "$m")"
    if [ "$FREE" -lt 1 ]; then
      echo "$m: no quota yet, skipped"
      PENDIENTES="$PENDIENTES $m"
      continue
    fi
    CAP="${CAPACIDAD:-$((FREE / 2))}"
    [ "$CAP" -ge 1 ] || CAP=1
    cat >"$BODY" <<JSON
{ "sku": { "name": "$SKU", "capacity": $CAP },
  "properties": {
    "model": { "format": "Anthropic", "name": "$m", "version": "$VERSION" },
    "modelProviderData": { "organizationName": "$ESC", "countryCode": "$COUNTRY", "industry": "$INDUSTRY" },
    "versionUpgradeOption": "NoAutoUpgrade" } }
JSON
    if [ "$MODE" = --simular ]; then
      echo "$m: would deploy with $CAP thousand tokens per minute, sending:"
      sed 's/^/    /' "$BODY"
      continue
    fi
    az rest --method put --url "$ARM/deployments/$m?api-version=$API" --body "@$BODY" --output none
    STATE=""
    for _ in $(seq 1 60); do
      STATE="$(desplegado "$m")"
      [ "$STATE" = Succeeded ] && break
      [ "$STATE" = Failed ] && { echo "FAIL: $m did not deploy" >&2; exit 1; }
      sleep 10
    done
    [ "$STATE" = Succeeded ] || { echo "FAIL: $m still $STATE after ten minutes" >&2; exit 1; }
    echo "$m: deployed, $CAP thousand tokens per minute"
  done

  if [ "$MODE" = --desplegar ]; then
    KEY="$(az cognitiveservices account keys list -g "$RG" -n "$ACCOUNT" --query key1 -o tsv)"
    for m in $MODELOS; do
      [ "$(desplegado "$m")" = Succeeded ] || continue
      # The key travels on stdin, so it never shows in the process list.
      CODE="$(printf 'x-api-key: %s\n' "$KEY" | curl -s -o /dev/null -w '%{http_code}' \
        -H @- -H 'content-type: application/json' -H 'anthropic-version: 2023-06-01' \
        -d "{\"model\":\"$m\",\"max_tokens\":64,\"messages\":[{\"role\":\"user\",\"content\":\"Responde solo: ok\"}]}" \
        "$HOST/anthropic/v1/messages")"
      [ "$CODE" = 200 ] || { echo "FAIL: $m answered HTTP $CODE" >&2; exit 1; }
      echo "verified: $m answers"
    done
  fi
  if [ -n "$PENDIENTES" ]; then
    echo "waiting on quota:$PENDIENTES"
  fi
fi

cat <<NEXT

When a model answers, set in Vercel (web, Production):
  ASESOR_LLM_BASE_URL=$HOST/anthropic
  ASESOR_LLM_API_KEY=<az cognitiveservices account keys list -g $RG -n $ACCOUNT --query key1 -o tsv>
Leave both unset until the Diagnóstico has a screen for the prose (P-28):
setting them is what opens the model gate.
NEXT
