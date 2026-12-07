# Todo backend

An HTTP API for managing todos.

The application runs in the project namespace.
Todos are stored in memory.

## Endpoints

- GET /todos - returns all todos.
- POST /todos - creates a new todo.

## Configuration

The application uses environment variables from
the shared todo-config ConfigMap.

- PORT: server port
- MAX_TODO_LENGTH: maximum todo length

## Create namespace and configuration

Run from the repository root:

```bash
kubectl apply -f namespaces/project.yaml
kubectl apply -f todo_app/manifests/configmap.yaml
```

## Build and deploy

Run from the todo_backend directory:

```bash
docker build -t todo-backend:2.6 .
k3d image import todo-backend:2.6
kubectl apply -f manifests
```

## Internal service

http://todo-backend-svc:2345/todos

## View logs

```bash
kubectl logs deployment/todo-backend -n project
```

## Check configuration

```bash
kubectl exec -n project deployment/todo-backend -- printenv PORT
kubectl exec -n project deployment/todo-backend -- printenv MAX_TODO_LENGTH
```

Todos reset when the backend container restarts.