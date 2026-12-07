# Log output

The application consists of two containers in a single pod.

- Writer generates a random string and writes a timestamp
  every five seconds.
- Reader serves the timestamp, random string and
  Ping pong counter through HTTP.

The containers share an emptyDir volume.

Both Log output and Ping pong run in the exercises namespace.

## Create namespace

Run from the repository root:

```bash
kubectl apply -f namespaces/exercises.yaml
```

## Build and deploy

Run from the log_output directory:

```bash
docker build -t log-output:2.1 .
k3d image import log-output:2.1
kubectl delete ingress todo-app-ingress -n default --ignore-not-found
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

## Check resources

```bash
kubectl get all -n exercises
kubectl get ingress -n exercises
```

## Access the applications

- Log output: http://localhost:8081/
- Ping pong: http://localhost:8081/pingpong