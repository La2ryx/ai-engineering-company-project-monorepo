#!/bin/sh
# Start both Next.js apps in the background
cd /uis/public-website && npm run dev -- -p 3001 &
cd /uis/backoffice && npm run dev -- -p 3000 &
wait
