apiVersion: services.cloud.sap.com/v1
kind: ServiceInstance
metadata:
  name: ${NAME_APP}-db
spec:
  serviceOfferingName: hana
  servicePlanName: hdi-shared
  parameters:
    schema: ${SCHEMA_NAME}
---
apiVersion: services.cloud.sap.com/v1
kind: ServiceBinding
metadata:
  name: ${NAME_APP}-db-binding
spec:
  secretName: ${NAME_APP}-db
  serviceInstanceName: ${NAME_APP}-db