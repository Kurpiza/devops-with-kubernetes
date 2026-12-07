# Todo backend

An HTTP API for managing todos stored in PostgreSQL.

The application runs in the project namespace.

## Endpoints

- GET /todos - returns all todos.
- POST /todos - creates a new todo.

## Database

- PostgreSQL 18.0
- StatefulSet with one replica
- Headless Service
- PersistentVolumeClaim using local-path storage
- Persistent todo storage

## Configuration

The application uses the todo-config ConfigMap:

- PORT
- MAX_TODO_LENGTH
- PGHOST
- PGPORT
- PGUSER
- PGDATABASE

PGPASSWORD is provided by a Kubernetes Secret.

## Create namespace and configuration

Run from the repository root:

```bash
kubectl apply -f namespaces/project.yaml
kubectl apply -f todo_app/manifests/configmap.yaml
```

## Create database secret

Run in PowerShell before the first deployment:

```powershell
$password = [guid]::NewGuid().ToString("N")
kubectl create secret generic postgres-secret -n project --from-literal="password=$password"
```

Do not recreate the secret for an existing database.

## Deploy PostgreSQL

Run from the repository root:

```bash
kubectl apply -f todo_backend/manifests/postgres.yaml
kubectl rollout status statefulset/postgres-ss -n project --timeout=300s
```

## Build and deploy

Run from the todo_backend directory:

```bash
docker build -t todo-backend:2.8 .
k3d image import todo-backend:2.8
kubectl apply -f manifests
```

## Internal service

http://todo-backend-svc:2345/todos

## View logs

```bash
kubectl logs deployment/todo-backend -n project
kubectl logs postgres-ss-0 -n project
```

## Check database

```bash
kubectl exec -n project postgres-ss-0 -- psql -U postgres -d todos -c "SELECT * FROM todos;"
```

## Test persistence

```bash
kubectl rollout restart deployment/todo-backend -n project
kubectl rollout status deployment/todo-backend -n project
kubectl delete pod postgres-ss-0 -n project
kubectl rollout status statefulset/postgres-ss -n project
```

Todos persist after application and database pod restarts.

Do not delete the database PVC.