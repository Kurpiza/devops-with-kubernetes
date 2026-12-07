# Todo app

A simple HTTP server with a configurable PORT.

## Run locally

```bash
node index.js
```

## Create the Kubernetes cluster

```bash
k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2
```

## Build and deploy

```bash
docker build -t todo-app:1.2 .
k3d image import todo-app:1.2
kubectl apply -f manifests
```

## View logs

```bash
kubectl logs deployment/todo-app
```

## Access the application

Open http://localhost:8081 in a browser.

The application is exposed using an Ingress and a ClusterIP Service.

If the Log output Ingress is active, remove it first:

```bash
kubectl delete ingress log-output-ingress
```