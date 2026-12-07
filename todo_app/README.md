# Todo app

A simple Todo web application.

## Features

- Random image from Lorem Picsum
- Image cached for 10 minutes
- Persistent image storage
- Todo input with a 140-character limit
- Send button
- Hardcoded list of todos

The Send button does not submit todos yet.

## Create the Kubernetes cluster

```bash
k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2
```

## Configure storage

Run from the repository root:

```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/todo-images
kubectl apply -f storage/todo-pv.yaml
kubectl apply -f storage/todo-pvc.yaml
```

## Build and deploy

Run from the todo_app directory:

```bash
docker build -t todo-app:1.13 .
k3d image import todo-app:1.13
kubectl delete ingress log-output-ingress --ignore-not-found
kubectl apply -f manifests
```

## Access the application

http://localhost:8081

## View logs

```bash
kubectl logs deployment/todo-app
```

## Test persistence

```bash
kubectl delete pod -l app=todo-app
kubectl wait --for=condition=Ready pod -l app=todo-app --timeout=120s
```

The cached image survives pod deletion.