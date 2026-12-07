# Ping pong

An HTTP server that returns pong and an increasing counter.
The counter is stored in memory.

## Build and deploy

```bash
docker build -t ping-pong:1.9 .
k3d image import ping-pong:1.9
kubectl apply -f manifests
```

## Configure shared Ingress

Run from the repository root:

```bash
kubectl delete ingress todo-app-ingress --ignore-not-found
kubectl apply -f log_output/manifests
```

The Log output image must also be built and imported
according to its README.

## Access the applications

- Log output: http://localhost:8081/
- Ping pong: http://localhost:8081/pingpong

The counter increases with every GET request to /pingpong.

## View logs

```bash
kubectl logs deployment/ping-pong
```