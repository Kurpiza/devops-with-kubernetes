# Log output

The application consists of two containers in a single pod.

- Writer generates a random string and writes a timestamp
  to a shared file every five seconds.
- Reader serves the timestamp, random string and
  Ping pong counter through HTTP.

The containers share an emptyDir volume.
The Ping pong counter is read from a PersistentVolume.

## Configure storage

Run from the repository root:

```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/kube
kubectl apply -f storage
```

## Build and deploy

Run from the log_output directory:

```bash
docker build -t log-output:1.11 .
k3d image import log-output:1.11
kubectl delete ingress todo-app-ingress --ignore-not-found
kubectl apply -f manifests
```

## View logs

```bash
kubectl logs deployment/log-output -c writer
kubectl logs deployment/log-output -c reader
```

## Access the applications

- Log output: http://localhost:8081/
- Ping pong: http://localhost:8081/pingpong

Deploy Ping pong according to its README.

Both applications share persistent storage
using a PersistentVolumeClaim.