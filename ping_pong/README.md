# Ping pong

An HTTP server with an in-memory request counter.

## Endpoints

- GET /pingpong - returns pong and increments the counter.
- GET /count - returns the current counter without incrementing it.

## Build and deploy

```bash
docker build -t ping-pong:2.1 .
k3d image import ping-pong:2.1
kubectl apply -f manifests
```

## Internal service

http://ping-pong-svc:2345/count

The Log output application retrieves the counter using HTTP.

## Access the application

http://localhost:8081/pingpong

Deploy Log output to configure the shared Ingress.

The counter resets when the container restarts.