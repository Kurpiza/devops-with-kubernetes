# Log output

The application consists of two containers in a single pod.

- Writer generates a random string and writes a timestamp
  every five seconds.
- Reader serves the timestamp, random string and
  Ping pong counter through HTTP.

The containers share an emptyDir volume.

Both Log output and Ping pong run in the exercises namespace.

## Configuration

A ConfigMap provides:

- MESSAGE environment variable
- information.txt mounted as a read-only volume

The configuration file is available at:

/config/information.txt

## Create namespace

Run from the repository root:

```bash
kubectl apply -f namespaces/exercises.yaml
```

## Build and deploy

Run from the log_output directory:

```bash
docker build -t log-output:2.5 .
k3d image import log-output:2.5
kubectl apply -f manifests/configmap.yaml
kubectl delete ingress todo-app-ingress -n project --ignore-not-found
kubectl apply -f manifests
```

Deploy Ping pong according to its README.

## Internal communication

http://ping-pong-svc:2345/count

## View logs

```bash
kubectl logs deployment/log-output -n exercises -c writer
kubectl logs deployment/log-output -n exercises -c reader
```

## Check configuration

```bash
kubectl get configmap -n exercises
kubectl describe configmap log-output-config -n exercises
```

## Access the applications

- Log output: http://localhost:8081/
- Ping pong: http://localhost:8081/pingpong

## Example output

```text
file content: this text is from file
env variable: MESSAGE=hello world
2026-12-07T05:10:17.705Z: 8523ecb1-c716-4cb6-a044-b9e83bb98e43
Ping / Pongs: 3
```
## Exercise 3.2 - Back to Ingress

The Log output and Ping-pong applications run in GKE
and share an Ingress.

Deploy Ping-pong according to its README first.

### Build and push

```powershell
$IMAGE = "europe-north1-docker.pkg.dev/dwk-gke-517110/my-repository/log-output:3.2"
docker build -t $IMAGE ./log_output
docker push $IMAGE
```

### Deploy

```powershell
kubectl apply -f log_output/manifests/configmap.yaml
kubectl apply -f log_output/gke/deployment.yaml
kubectl apply -f log_output/gke/service.yaml
kubectl apply -f log_output/gke/ingress.yaml
kubectl rollout status deployment/log-output -n exercises
```

### Test

```powershell
kubectl get pods,svc,ingress -n exercises

$IP = kubectl get ingress log-output-ingress -n exercises -o jsonpath='{.status.loadBalancer.ingress[0].ip}'

curl.exe "http://$IP/"
curl.exe "http://$IP/pingpong"
curl.exe "http://$IP/"
```

The root path displays the configuration, timestamp,
random string and Ping-pong counter.

The /pingpong path increases the counter.

Both applications use NodePort services.

Ingress provisioning may take several minutes.
Both endpoints were successfully tested in GKE.

The GKE version uses service port 80 for Ping-pong.
Earlier local configurations are available in previous releases.


## Exercise 3.3 - To the Gateway

The Ingress has been replaced with Gateway API.
Both applications use ClusterIP services.

### Enable Gateway API

```powershell
gcloud container clusters update dwk-cluster --location=europe-north1-b --gateway-api=standard
kubectl get gatewayclass
```

### Remove the previous Ingress

```powershell
kubectl delete ingress log-output-ingress -n exercises --ignore-not-found
```

### Deploy

```powershell
kubectl apply -f ping_pong/gke/service.yaml
kubectl apply -f log_output/gke/service.yaml
kubectl apply -f log_output/gke/gateway.yaml
kubectl apply -f log_output/gke/route.yaml
```

### Test

```powershell
kubectl get gateway,httproute -n exercises

$IP = kubectl get gateway my-gateway -n exercises -o jsonpath='{.status.addresses[0].value}'

curl.exe "http://$IP/"
curl.exe "http://$IP/pingpong"
```

The Gateway uses the gke-l7-global-external-managed GatewayClass.

The HTTPRoute routes / to Log output and /pingpong to Ping-pong.

Gateway provisioning may take several minutes.

Both endpoints were successfully tested in GKE.
No application code or database changes were required.


## Exercise 3.4 - Rewritten routing

The HTTPRoute uses a URLRewrite filter with ReplacePrefixMatch
to rewrite /pingpong to / before forwarding requests to Ping-pong.

The Log output route remains unchanged.

### Apply the route

```powershell
kubectl apply -f log_output/gke/route.yaml
kubectl describe httproute my-route -n exercises
```

### Test

```powershell
$IP = kubectl get gateway my-gateway -n exercises -o jsonpath='{.status.addresses[0].value}'

curl.exe -i "http://$IP/"
curl.exe -i "http://$IP/pingpong"
```

The HTTPRoute was successfully reconciled in GKE.

