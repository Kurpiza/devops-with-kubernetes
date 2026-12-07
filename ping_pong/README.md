# Ping pong

An HTTP application that stores its counter in PostgreSQL.

The application and database run in the exercises namespace.

## Endpoints

- GET /pingpong - increments the counter and returns pong.
- GET /count - returns the current counter.

## Database

- PostgreSQL 18.0
- StatefulSet with one replica
- Headless Service
- PersistentVolumeClaim using local-path storage
- Database password stored in a Kubernetes Secret

## Create namespace

Run from the repository root:

```bash
kubectl apply -f namespaces/exercises.yaml
```

## Create database secret

Run in PowerShell before the first deployment:

```powershell
$password = [guid]::NewGuid().ToString("N")
kubectl create secret generic postgres-secret -n exercises --from-literal="password=$password"
```

Do not recreate the secret for an existing database.

## Deploy PostgreSQL

Run from the repository root:

```bash
kubectl apply -f ping_pong/manifests/postgres.yaml
kubectl rollout status statefulset/postgres-ss -n exercises --timeout=300s
```

## Build and deploy

Run from the ping_pong directory:

```bash
docker build -t ping-pong:2.7 .
k3d image import ping-pong:2.7
kubectl apply -f manifests
```

## Access the application

Deploy Log output according to its README.

http://localhost:8081/pingpong

## View logs

```bash
kubectl logs deployment/ping-pong -n exercises
kubectl logs postgres-ss-0 -n exercises
```

## Check database

```bash
kubectl exec -n exercises postgres-ss-0 -- psql -U postgres -d pingpong -c "SELECT * FROM counter;"
```

## Test persistence

```bash
kubectl rollout restart deployment/ping-pong -n exercises
kubectl rollout status deployment/ping-pong -n exercises
kubectl delete pod postgres-ss-0 -n exercises
kubectl rollout status statefulset/postgres-ss -n exercises
```

The counter persists after application and database pod restarts.
Do not delete the database PVC.