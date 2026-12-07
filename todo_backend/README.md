# Todo backend

An HTTP API for managing todos.

The application runs in the project namespace.
Todos are stored in memory.

## Endpoints

- GET /todos - returns all todos.
- POST /todos - creates a new todo.

Todos must contain between 1 and 140 characters.

## Create namespace

Run from the repository root:

```bash
kubectl apply -f namespaces/project.yaml
```

## Build and deploy

Run from the todo_backend directory:

```bash
docker build -t todo-backend:2.2 .
k3d image import todo-backend:2.2
kubectl apply -f manifests
```

## Internal service

http://todo-backend-svc:2345/todos

## View logs

```bash
kubectl logs deployment/todo-backend -n project
```

Todos reset when the backend container restarts.