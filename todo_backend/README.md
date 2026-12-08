# Todo Backend

A Node.js HTTP backend for the Todo application running in Kubernetes.

## Features

- GET /todos returns all todos.
- POST /todos creates a new todo.
- Todos are stored in PostgreSQL.
- Database data persists after pod restarts.
- Configuration is provided through environment variables.
- Database password is stored in a Kubernetes Secret.
- Todos must not exceed 140 characters.
- Accepted and rejected todos are logged.
- Backend logs can be viewed in Grafana using Loki.

## Database

PostgreSQL 18.0 runs as a StatefulSet with one replica.

The database uses a Headless Service and a PersistentVolumeClaim with the local-path storage class.

## Configuration

The backend uses the shared todo-config ConfigMap.

| Variable | Description |
|---|---|
| PORT | Backend port |
| MAX_TODO_LENGTH | Maximum todo length |
| PGHOST | PostgreSQL service |
| PGPORT | PostgreSQL port |
| PGUSER | PostgreSQL username |
| PGDATABASE | PostgreSQL database name |
| PGPASSWORD | PostgreSQL password from Secret |

## Installation

Run the following commands from the repository root.

### Create namespace and ConfigMap

```powershell
kubectl apply -f namespaces/project.yaml
kubectl apply -f todo_app/manifests/configmap.yaml
```

### Create database Secret

Run this only if the Secret does not already exist.

```powershell
$password = [guid]::NewGuid().ToString("N")
kubectl create secret generic postgres-secret -n project --from-literal="password=$password"
```

### Deploy PostgreSQL

```powershell
kubectl apply -f todo_backend/manifests/postgres.yaml
kubectl rollout status statefulset/postgres-ss -n project --timeout=300s
```

### Build and import the backend image

```powershell
docker build -t todo-backend:2.10 ./todo_backend
k3d image import todo-backend:2.10 -c k3s-default
```

### Deploy the backend

```powershell
kubectl apply -f todo_backend/manifests
kubectl rollout status deployment/todo-backend -n project --timeout=300s
```

### Check resources

```powershell
kubectl get pods -n project
kubectl get services -n project
kubectl get pvc -n project
```

## API

The backend is available inside the cluster at:

http://todo-backend-svc:2345

### GET /todos

Returns all stored todos as a JSON array.

Example response:

```json
["Moi", "Read a Wikipedia article"]
```

### POST /todos

Creates a new todo.

Example request:

```json
{
  "todo": "Moi"
}
```

Successful response:

```json
{
  "todo": "Moi"
}
```

## Request validation

The backend validates all incoming todos.

- Valid todos return HTTP 201 Created.
- Empty or invalid todos return HTTP 400 Bad Request.
- Todos exceeding 140 characters return HTTP 400 Bad Request.
- Rejected todos are not stored in PostgreSQL.

## Testing

Start port forwarding in a separate terminal:

```powershell
kubectl port-forward -n project svc/todo-backend-svc 3001:2345
```

### Get all todos

```powershell
curl.exe http://localhost:3001/todos
```

### Create a valid todo

```powershell
@{todo="Moi"} | ConvertTo-Json -Compress | Set-Content -Encoding ascii todo-test.json

curl.exe -i -H "Content-Type: application/json" --data-binary "@todo-test.json" http://localhost:3001/todos
```

Expected response:

```text
HTTP/1.1 201 Created
{"todo":"Moi"}
```

### Create an invalid todo

Send a todo containing 150 characters.

```powershell
@{todo=("x" * 150)} | ConvertTo-Json -Compress | Set-Content -Encoding ascii todo-test.json

curl.exe -i -H "Content-Type: application/json" --data-binary "@todo-test.json" http://localhost:3001/todos
```

Expected response:

```text
HTTP/1.1 400 Bad Request
{"error":"Todo must not exceed 140 characters"}
```

Remove the temporary test file:

```powershell
Remove-Item todo-test.json
```

## Request logging

The backend logs received, accepted and rejected todos.

View backend logs:

```powershell
kubectl logs -n project deployment/todo-backend
```

Example output:

```text
Received todo: "Moi"
Accepted todo: "Moi"
Rejected todo: 150 characters, maximum 140.
```

Follow backend logs in real time:

```powershell
kubectl logs -f -n project deployment/todo-backend
```

## Monitoring with Grafana

The monitoring stack consists of Prometheus, Loki, Grafana and Grafana Alloy.

Installation instructions are available in the [Monitoring README](../monitoring/README.md).

Start Grafana port forwarding:

```powershell
kubectl port-forward -n monitoring svc/grafana 3000:80
```

Open:

http://localhost:3000

Local development credentials:

- Username: admin
- Password: admin

Open Explore, select Loki and switch to Code mode.

### View all backend logs

```logql
{namespace="project", container="todo-backend"}
```

### View received todos

```logql
{namespace="project", container="todo-backend"} |= "Received todo"
```

### View accepted todos

```logql
{namespace="project", container="todo-backend"} |= "Accepted todo"
```

### View rejected todos

```logql
{namespace="project", container="todo-backend"} |= "Rejected todo"
```

Select the last 15 minutes and run the query.

## Database contents

View stored todos directly in PostgreSQL:

```powershell
kubectl exec -n project postgres-ss-0 -- psql -U postgres -d todos -c "SELECT * FROM todos;"
```

## Persistence testing

Restart the backend:

```powershell
kubectl rollout restart deployment/todo-backend -n project
kubectl rollout status deployment/todo-backend -n project --timeout=300s
```

Restart the PostgreSQL pod:

```powershell
kubectl delete pod postgres-ss-0 -n project
kubectl rollout status statefulset/postgres-ss -n project --timeout=300s
```

Verify that previously created todos are still available.

Do not delete the PersistentVolumeClaim because it contains the database data.

## Test results

- Valid todos were successfully created.
- Todos exceeding 140 characters were rejected.
- Valid requests returned HTTP 201.
- Invalid requests returned HTTP 400.
- Accepted and rejected todos appeared in backend logs.
- Backend logs were successfully displayed in Grafana.
- Database persistence was verified in exercise 2.8.

## Exercise

2.10 - The project, step 13
## Exercise 3.5 - Kustomize and GKE

The Todo backend and PostgreSQL are deployed to GKE using
the kustomization.yaml file in the repository root.

The GKE manifests are located in todo_backend/gke.

PostgreSQL uses dynamically provisioned persistent storage.
The database password is stored in a Kubernetes Secret.

### Deploy

Follow the initial setup instructions in todo_app/README.md.

```powershell
kubectl apply -k .
kubectl rollout status statefulset/postgres-ss -n project
kubectl rollout status deployment/todo-backend -n project
```

The backend remains accessible internally through
todo-backend-svc on port 2345.

No application code changes were required.


## Exercise 3.6 - Automatic deployment

The Todo backend is built, published and deployed automatically
by the GitHub Actions workflow in .github/workflows/main.yaml.

The workflow uses Kustomize to update the backend image.

PostgreSQL and its persistent storage remain unchanged.

See todo_app/README.md for deployment instructions.


## Exercise 3.7 - Separate environments for branches

Each branch environment has its own Todo backend,
PostgreSQL database, Secret and persistent storage.

The main branch uses the project namespace.
Other branches use namespaces matching their branch names.

The deployment pipeline creates the database Secret
only if it does not already exist.

See todo_app/README.md for deployment instructions.

