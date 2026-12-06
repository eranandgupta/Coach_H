#!/bin/sh
# Calls one of the app's cron endpoints, the way Vercel Cron used to.
# Usage (from hPanel → Advanced → Cron Jobs):
#   sh $HOME/cron/hostinger-cron.sh reconcile-subscriptions
# Reads the secret from $HOME/cron/.cron_secret (one line, same value as the app's CRON_SECRET),
# so the secret never appears in the cron command shown in hPanel.

JOB="$1"
case "$JOB" in
  indexnow|reconcile-subscriptions|expiry-reminders) ;;
  *) echo "unknown job: $JOB" >&2; exit 2 ;;
esac

SECRET_FILE="$HOME/cron/.cron_secret"
SECRET=$(tr -d '\r\n' < "$SECRET_FILE") || exit 1
LOG="$HOME/cron/cron.log"

STATUS=$(curl -sS -m 120 -o /tmp/cron-$JOB.out -w '%{http_code}' \
  -H "Authorization: Bearer $SECRET" \
  "https://coachhimanshu.com/api/cron/$JOB")

echo "$(date -u '+%Y-%m-%dT%H:%M:%SZ') $JOB $STATUS $(head -c 300 /tmp/cron-$JOB.out)" >> "$LOG"
[ "$STATUS" = "200" ]
