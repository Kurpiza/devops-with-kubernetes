# Todo app

A simple HTTP server with a configurable PORT.

## Run locally

```bash
node index.js
```

## Build and deploy

```bash
docker build -t todo-app:1.2 .
k3d image import todo-app:1.2
kubectl create deployment todo-app --image=todo-app:1.2
```

## View logs

```bash
kubectl logs deployment/todo-app
```