---
apiVersion: v1
kind: Service
metadata:
  name: ${NAME_APP}
  labels:
    app: ${NAME_APP}
    service: ${NAME_APP}
spec:
  ports:
  - port: 4004
    name: http
  selector:
    app: ${NAME_APP}
---
apiVersion: gateway.kyma-project.io/v1alpha1
kind: APIRule
metadata:
  labels:
    app: ${NAME_APP}
  name: ${NAME_APP}
spec:
  service:
    host: ${NAME_APP}
    name: ${NAME_APP}
    port: 4004
  gateway: kyma-gateway.kyma-system.svc.cluster.local
  rules:
    - path: /.*
      methods: ["GET", "PUT", "POST", "HEAD", "PATCH", "DELETE" ]
      accessStrategies:
        - handler: noop
      mutators: []
 