# Deployment Guide

## 1. Vercel (Frontend + Serverless proxy)
Configured via `vercel.json`. Rewrites `/api/(.*)` to backend or standalone API server.

## 2. Heroku / Render (Full-Stack / Python Container)
Configured via root `Procfile` (`web: cd backend && gunicorn app:app`).
Ensure environment variables are populated in production console.
