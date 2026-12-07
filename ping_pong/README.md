# Ping pong

An HTTP server with an in-memory request counter.

The application runs in the exercises namespace.

## Endpoints

- GET /pingpong - returns pong and increments the counter.
- GET /count - returns the current counter.

## Create namespace

Run from the repository root:

```bash
kubectl apply -f namespaces/exercises.yaml
```

## Build and deploy

Run from the ping_pong directory:

```bash
docker build -t ping-pong:2.1 .
k3d image import ping-pong:2.1
kubectl apply -f manifests
```

## Internal service

http://ping-pong-svc:2345/count

## Access the application

http://localhost:8081/pingpong

Deploy Log output to configure the shared Ingress.

## View logs

```bash
kubectl logs deployment/ping-pong -n exercises
```

The counter resets when the container restarts.