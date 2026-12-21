#!/bin/sh
# Start both FastAPI apps in the background
cd /app/api && uvicorn src.app:app --host 0.0.0.0 --port 8001 --reload &
cd /app/supplier-directory-api && uvicorn src.app:app --host 0.0.0.0 --port 8002 --reload &
wait
