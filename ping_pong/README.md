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
## Exercise 3.1 – Google Kubernetes Engine

The Ping-pong application runs on Google Kubernetes
Engine with a PostgreSQL database.

The application is exposed using a LoadBalancer service.

### Build and push the image

```powershell
$IMAGE = "europe-north1-docker.pkg.dev/dwk-gke-517110/my-repository/ping-pong:3.1"
docker build -t $IMAGE ./ping_pong
docker push $IMAGE
```

### Deploy to GKE

Run from the repository root with the GKE context selected.

```powershell
kubectl apply -f namespaces/exercises.yaml

$password = [guid]::NewGuid().ToString("N")
kubectl create secret generic postgres-secret -n exercises --from-literal="password=$password"
Remove-Variable password

kubectl apply -f ping_pong/gke/postgres.yaml
kubectl rollout status statefulset/postgres-ss -n exercises

kubectl apply -f ping_pong/gke/deployment.yaml
kubectl apply -f ping_pong/gke/service.yaml
kubectl rollout status deployment/ping-pong -n exercises
```

Create the database secret only if it does not already exist.

The GKE node service account requires read access to
the Artifact Registry repository.

### Test

```powershell
kubectl get pods,svc,pvc -n exercises
$IP = kubectl get svc ping-pong-svc -n exercises -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
curl.exe "http://$IP/pingpong"
curl.exe "http://$IP/pingpong"
curl.exe "http://$IP/count"
```

The Ping-pong counter increases with each request.
The counter is stored in PostgreSQL.
## Exercise 3.2 - Back to Ingress

The Ping-pong application is exposed through a GKE Ingress.

### Build and push

```powershell
$IMAGE = "europe-north1-docker.pkg.dev/dwk-gke-517110/my-repository/ping-pong:3.2"
docker build -t $IMAGE ./ping_pong
docker push $IMAGE
```

### Deploy

Use the PostgreSQL database and secret from exercise 3.1.

```powershell
kubectl apply -f ping_pong/gke/deployment.yaml
kubectl apply -f ping_pong/gke/service.yaml
kubectl rollout status deployment/ping-pong -n exercises
```

The service uses NodePort instead of LoadBalancer.

Endpoints:

- / returns HTTP 200 for health checks.
- /pingpong increases the counter.
- /count returns the current counter value.

The counter is stored in PostgreSQL.

The shared Ingress is defined in log_output/gke/ingress.yaml.
Both applications were successfully tested through the Ingress.


## Exercise 3.3 - To the Gateway

The Ingress has been replaced with Gateway API.

The Ping-pong service now uses ClusterIP.

```powershell
kubectl apply -f ping_pong/gke/service.yaml
```

The shared Gateway and HTTPRoute are defined in
log_output/gke/gateway.yaml and log_output/gke/route.yaml.

The /pingpong endpoint remains unchanged.
The application was successfully tested through the Gateway.


## Exercise 3.4 - Rewritten routing

The Ping-pong application now responds at the root path /.
The /count endpoint and PostgreSQL counter remain unchanged.

### Build and push

```powershell
$IMAGE = "europe-north1-docker.pkg.dev/dwk-gke-517110/my-repository/ping-pong:3.4"

docker build -t $IMAGE ./ping_pong
docker push $IMAGE
```

### Deploy

```powershell
kubectl apply -f ping_pong/gke/deployment.yaml
kubectl rollout status deployment/ping-pong -n exercises
kubectl apply -f log_output/gke/route.yaml
```

The Gateway rewrites external /pingpong requests to /.

Both internal and external Ping-pong requests were successfully tested.

GKE health checks to the root path may also increase the counter.

