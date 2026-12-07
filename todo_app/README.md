# Todo app

A simple server-side rendered Todo application.

The application runs in the project namespace.

## Features

- Random image from Lorem Picsum
- Image cached for 10 minutes
- Persistent image storage
- Todo input with a 140-character limit
- Creating and displaying todos
- HTTP communication with the Todo backend

## Create the Kubernetes cluster

If the cluster does not already exist:

```bash
k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2
```

## Create namespace

Run from the repository root:

```bash
kubectl apply -f namespaces/project.yaml
```

## Configure storage

Run from the repository root:

```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/todo-images
kubectl apply -f storage/todo-pv.yaml
kubectl apply -f storage/todo-pvc.yaml
```

## Backend

Deploy todo_backend according to its README.

## Build and deploy

Run from the todo_app directory:

```bash
docker build -t todo-app:2.2 .
k3d image import todo-app:2.2
kubectl delete ingress log-output-ingress -n exercises --ignore-not-found
kubectl apply -f manifests
```

## Access the application

http://localhost:8081

## View logs

```bash
kubectl logs deployment/todo-app -n project
kubectl logs deployment/todo-backend -n project
```

## Check resources

```bash
kubectl get all -n project
kubectl get pvc -n project
kubectl get pv
kubectl get ingress -n project
```

Images are stored in a PersistentVolume.
Todos are stored in the backend memory.