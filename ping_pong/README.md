# Ping pong

An HTTP server with a persistent request counter.

The counter is stored in a file on a PersistentVolume
shared with the Log output application.

## Configure storage

Run from the repository root:

```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/kube
kubectl apply -f storage
```

## Build and deploy

Run from the ping_pong directory:

```bash
docker build -t ping-pong:1.11 .
k3d image import ping-pong:1.11
kubectl apply -f manifests
```

## Access the application

http://localhost:8081/pingpong

Deploy Log output according to its README
to configure the shared Ingress.

## Test persistence

```bash
kubectl delete pod -l app=ping-pong
kubectl wait --for=condition=Ready pod -l app=ping-pong --timeout=120s
```

The counter survives pod deletion.