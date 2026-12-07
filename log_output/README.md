# Log output

Prints a random string and a timestamp every five seconds.

## Build and deploy

```bash
docker build -t log-output:1.1 .
k3d image import log-output:1.1
kubectl create deployment log-output --image=log-output:1.1
```

## View logs

```bash
kubectl logs -f deployment/log-output
```