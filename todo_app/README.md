# Todo app

A simple web application displaying a random image
from Lorem Picsum.

The image is cached for 10 minutes and stored
in a PersistentVolume.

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
docker build -t todo-app:1.12 .
k3d image import todo-app:1.12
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
kubectl exec deployment/todo-app -- sha256sum /data/image.jpg
kubectl delete pod -l app=todo-app
kubectl wait --for=condition=Ready pod -l app=todo-app --timeout=120s
kubectl exec deployment/todo-app -- sha256sum /data/image.jpg
```

The image survives pod deletion.

## Test cache expiration

```bash
kubectl exec deployment/todo-app -- touch -t 200001010000 /data/image.jpg
```

Refresh the browser to download a new image.