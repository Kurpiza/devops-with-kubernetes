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