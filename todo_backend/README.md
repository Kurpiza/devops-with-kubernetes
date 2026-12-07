# Todo backend

An HTTP API for managing todos.

Todos are stored in memory.

## Endpoints

- GET /todos - returns all todos.
- POST /todos - creates a new todo.

Todos must contain between 1 and 140 characters.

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
kubectl logs deployment/todo-backend
```

Todos reset when the backend container restarts.