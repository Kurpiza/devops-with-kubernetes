# Log output

The application consists of two containers in a single pod.

- Writer generates a random string and writes a timestamp
  to a shared file every five seconds.
- Reader reads the file and serves its contents through HTTP.

The containers share an emptyDir volume.

## Build and deploy

```bash
docker build -t log-output:1.10 .
k3d image import log-output:1.10
kubectl apply -f manifests
```

## View logs

```bash
kubectl logs deployment/log-output -c writer
kubectl logs deployment/log-output -c reader
```

## Read the shared file

```bash
kubectl exec deployment/log-output -c reader -- cat /shared/status.txt
```

## Access the applications

- Log output: http://localhost:8081/
- Ping pong: http://localhost:8081/pingpong

The Ingress is shared with the Ping pong application.
Deploy Ping pong according to its README.

If the Todo app Ingress is active, remove it first:

```bash
kubectl delete ingress todo-app-ingress --ignore-not-found
```