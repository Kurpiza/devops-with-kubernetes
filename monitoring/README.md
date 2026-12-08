# Monitoring

The monitoring stack consists of Prometheus, Loki, Grafana and Grafana Alloy.

- Prometheus collects metrics.
- Loki stores logs.
- Alloy collects pod logs.
- Grafana visualizes metrics and logs.

## Installation

Run the following commands from the repository root.

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

helm upgrade --install prom prometheus-community/prometheus --namespace monitoring --create-namespace --values monitoring/prom-values.yaml

helm upgrade --install loki grafana/loki --namespace monitoring --values monitoring/loki-values.yaml

helm upgrade --install k8smon grafana/k8s-monitoring --namespace monitoring --values monitoring/k8smon-values.yaml

helm upgrade --install grafana grafana/grafana --namespace monitoring --values monitoring/grafana-values.yaml
```

## Access Grafana

```bash
kubectl port-forward -n monitoring svc/grafana 3000:80
```

Open http://localhost:3000.

Local development credentials:

- Username: admin
- Password: admin

## Todo backend logs

Open Explore, select Loki and use the following query:

```logql
{namespace="project", container="todo-backend"}
```

Rejected todos:

```logql
{namespace="project", container="todo-backend"} |= "Rejected todo"
```

## Test results

- A valid todo containing "Moi" returned HTTP 201.
- A todo containing 150 characters returned HTTP 400.
- Accepted and rejected requests were logged by the backend.
- Backend logs were visible in Grafana.

## Local environment limitations

The Loki chunks cache remains pending because its default memory request exceeds the available memory of the local Kubernetes environment. The backend logging functionality was successfully tested without changing the monitoring configuration.