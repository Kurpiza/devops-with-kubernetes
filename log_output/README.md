# Log output

The application consists of two containers in a single pod.

- Writer generates a random string and writes a timestamp
  to a shared file every five seconds.
- Reader serves the timestamp, random string and
  Ping pong counter through HTTP.

The containers share an emptyDir volume.

The Ping pong counter is retrieved through HTTP
instead of a shared PersistentVolume.

## Build and deploy

```bash
docker build -t log-output:2.1 .
k3d image import log-output:2.1
kubectl delete ingress todo-app-ingress --ignore-not-found
kubectl apply -f manifests
```

Deploy Ping pong according to its README.

## Internal communication

The reader retrieves the counter from:

http://ping-pong-svc:2345/count

## View logs

```bash
kubectl logs deployment/log-output -c writer
kubectl logs deployment/log-output -c reader
```

## Access the applications

- Log output: http://localhost:8081/
- Ping pong: http://localhost:8081/pingpong