# Log output

Prints a random string and a timestamp every five seconds.

## Build and deploy

```bash
docker build -t log-output:1.1 .
k3d image import log-output:1.1
kubectl apply -f manifests/deployment.yaml
```

## Restart

```bash
kubectl rollout restart deployment/log-output
```

## View logs

```bash
kubectl logs -f deployment/log-output
```