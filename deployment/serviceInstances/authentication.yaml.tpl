--- 
apiVersion: services.cloud.sap.com/v1alpha1
kind: ServiceInstance
metadata:
  name: ${NAME_APP}-xsuaa
  namespace: ${NAME_APP}
spec:
  parameters:
    attributes: []
    oauth2-configuration:
      redirect-uris:
        - 'https://*.${CLUSTER_URL}.kyma.ondemand.com/**'
    role-templates: []
    scopes: []
    tenant-mode: dedicated
    xsappname: ${NAME_APP}
  serviceOfferingName: xsuaa
  servicePlanName: application
  externalName: ${NAME_APP}-xsuaa
---
apiVersion: services.cloud.sap.com/v1
kind: ServiceBinding
metadata:
  name: ${NAME_APP}-auth
spec:
  secretName: ${NAME_APP}-auth
  serviceInstanceName: ${NAME_APP}-xsuaa