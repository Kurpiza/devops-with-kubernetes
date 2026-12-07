# Log output

Prints a random string and a timestamp every five seconds.
The current status is also available through HTTP.

## Build and deploy

```bash
docker build -t log-output:1.7 .
k3d image import log-output:1.7
kubectl apply -f manifests
```

## View logs

```bash
kubectl logs -f deployment/log-output
```

## Access the application

Open http://localhost:8081 in a browser.

The application is exposed using an Ingress and a ClusterIP Service.

## Shared Ingress

The Ingress is shared with the Ping pong application.

- Log output: http://localhost:8081/
- Ping pong: http://localhost:8081/pingpong

Deploy the Ping pong application according to its README.