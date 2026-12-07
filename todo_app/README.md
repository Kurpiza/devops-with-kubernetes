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
kubectl apply -f manifests/deployment.yaml
```

## View logs

```bash
kubectl logs deployment/todo-app
```

## Access the application

```bash
kubectl port-forward deployment/todo-app 3003:3000
```

Open http://localhost:3003 in a browser.