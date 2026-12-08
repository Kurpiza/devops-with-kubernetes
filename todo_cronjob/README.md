# Todo CronJob

A Kubernetes CronJob that creates a new todo every hour.

The application fetches a random Wikipedia article
and creates a todo containing its URL.

## Features

- Runs once every hour
- Fetches a random Wikipedia article
- Reads the HTTP redirect Location header
- Respects the maximum todo length
- Sends the todo to the Todo backend
- Todos are stored in PostgreSQL

## Configuration

Environment variables from the todo-config ConfigMap:

- BACKEND_URL
- WIKIPEDIA_URL
- REQUEST_TIMEOUT
- MAX_TODO_LENGTH

## Requirements

Deploy the Todo app, Todo backend and PostgreSQL
according to their README files.

## Apply configuration

Run from the repository root:

```bash
kubectl apply -f todo_app/manifests/configmap.yaml
```

## Build and deploy

Run from the todo_cronjob directory:

```bash
docker build -t todo-cronjob:2.9 .
k3d image import todo-cronjob:2.9
kubectl apply -f manifests
```

## Check CronJob

```bash
kubectl get cronjobs -n project
```

## Manual test

```bash
kubectl create job --from=cronjob/todo-cronjob todo-cronjob-test -n project
kubectl wait --for=condition=complete job/todo-cronjob-test -n project --timeout=120s
kubectl logs job/todo-cronjob-test -n project
```

## Remove test job

```bash
kubectl delete job todo-cronjob-test -n project
```

## Access the application

http://localhost:8081

The generated todo appears in the Todo list.

The CronJob runs automatically every hour.
## Exercise 3.5 - Kustomize and GKE

The CronJob is included in the repository root kustomization.yaml.

Its GKE manifest is located in todo_cronjob/gke/cronjob.yaml.

### Deploy and inspect

```powershell
kubectl apply -k .
kubectl get cronjob -n project
kubectl get jobs -n project
```

The hourly schedule and application code remain unchanged.


## Exercise 3.6 - Automatic deployment

The CronJob image is built and published automatically
by the GitHub Actions deployment pipeline.

Kustomize updates the CronJob image during deployment.

The hourly schedule remains unchanged.

See todo_app/README.md for deployment instructions.


## Exercise 3.7 - Separate environments for branches

Each branch environment includes its own CronJob.

The CronJob communicates with the Todo backend
in the same namespace.

The hourly schedule remains unchanged.

See todo_app/README.md for deployment instructions.

