# Todo app

A server-side rendered Todo application running
in the project namespace.

## Features

- Random image from Lorem Picsum
- Image cached for 10 minutes
- Persistent image storage
- Creating and displaying todos
- Configurable todo length limit
- Persistent todo storage in PostgreSQL
- HTTP communication with the Todo backend

## Configuration

The todo-config ConfigMap provides environment variables:

- PORT
- BACKEND_URL
- IMAGE_URL
- IMAGE_PATH
- CACHE_TIME
- REQUEST_TIMEOUT
- MAX_TODO_LENGTH
- PGHOST
- PGPORT
- PGUSER
- PGDATABASE

The database password is stored in a Kubernetes Secret.

## Create the Kubernetes cluster

If the cluster does not already exist:

```bash
k3d cluster create --port 8082:30080@agent:0 -p 8081:80@loadbalancer --agents 2
```

## Create namespace and configuration

Run from the repository root:

```bash
kubectl apply -f namespaces/project.yaml
kubectl apply -f todo_app/manifests/configmap.yaml
```

## Configure storage

Run from the repository root:

```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/todo-images
kubectl apply -f storage/todo-pv.yaml
kubectl apply -f storage/todo-pvc.yaml
```

## Backend

Deploy PostgreSQL and todo_backend according to
the todo_backend README.

## Build and deploy

Run from the todo_app directory:

```bash
docker build -t todo-app:2.6 .
k3d image import todo-app:2.6
kubectl delete ingress log-output-ingress -n exercises --ignore-not-found
kubectl apply -f manifests
```

## Access the application

http://localhost:8081

## View logs

```bash
kubectl logs deployment/todo-app -n project
kubectl logs deployment/todo-backend -n project
```

## Check resources

```bash
kubectl get all -n project
kubectl get configmap -n project
kubectl get pvc -n project
kubectl get pv
kubectl get ingress -n project
```

Images are stored in a PersistentVolume.
Todos are stored in PostgreSQL and persist after restarts.
## Automatic Wikipedia todos

The todo_cronjob application creates a new todo
every hour using a random Wikipedia article.

Deploy it according to the todo_cronjob README.

Additional ConfigMap variable:

- WIKIPEDIA_URL

Check the CronJob:

```bash
kubectl get cronjobs -n project
```
## Exercise 3.6 - Automatic deployment

The Todo project is automatically deployed to Google Kubernetes
Engine using GitHub Actions.

The workflow is located at .github/workflows/main.yaml.

The deployment pipeline:

1. Authenticates to Google Cloud using Workload Identity Federation.
2. Builds the Todo app, backend and CronJob Docker images.
3. Publishes the images to Google Artifact Registry.
4. Updates the images using Kustomize.
5. Deploys the project to GKE.
6. Verifies the application deployment rollouts.

### GitHub environment

The workflow uses the GKE_PROJECT environment with the following
environment secrets:

- GKE_PROJECT
- SERVICE_ACCOUNT
- WORKLOAD_IDENTITY_PROVIDER

Authentication uses short-lived credentials instead of a service
account JSON key.

The PostgreSQL Secret must already exist in the project namespace.

### Trigger deployment

```powershell
git push origin main
```

### Verify deployment

```powershell
kubectl get deployments -n project -o custom-columns="NAME:.metadata.name,IMAGE:.spec.template.spec.containers[0].image"

kubectl get pods,svc,pvc,cronjob -n project
```

The image tags contain the branch name and Git commit SHA.

The GitHub Actions workflow completed successfully and the
automatically deployed application images were verified in GKE.


## Exercise 3.7 - Separate environments for branches

The GitHub Actions workflow deploys each Git branch into
a separate Kubernetes namespace.

The main branch is deployed into the project namespace.
Other branches are deployed into namespaces matching their names.

Each environment has its own:

- Todo application
- Todo backend
- PostgreSQL database
- Persistent storage
- ConfigMap
- Database Secret
- CronJob
- LoadBalancer service

The database Secret is created automatically if it does not exist.

### Create a test environment

```powershell
git checkout -b test
git push -u origin test
```

### Inspect environments

```powershell
kubectl get pods,svc,pvc,cronjob -n project
kubectl get pods,svc,pvc,cronjob -n test
```

### Access environments

```powershell
$TODO_IP = kubectl get svc todo-app-svc -n project -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
$TEST_IP = kubectl get svc todo-app-svc -n test -o jsonpath='{.status.loadBalancer.ingress[0].ip}'

Start-Process "http://$TODO_IP/"
Start-Process "http://$TEST_IP/"
```

Both environments were successfully tested.

Branch deletion does not automatically remove the environment
in this exercise.

