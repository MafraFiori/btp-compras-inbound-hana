---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${NAME_APP}
  labels:
    app: ${NAME_APP}
    version: v1
spec:
  replicas: 1
  selector:
    matchLabels:
      app: ${NAME_APP}
      version: v1
  template:
    metadata:
      labels:
        app: ${NAME_APP}
        version: v1
    spec:
      containers:
        - name: ${NAME_APP}
          image: 837663801964.dkr.ecr.us-east-1.amazonaws.com/${NAME_APP}
          imagePullPolicy: Always
          resources:
            limits:
              memory: 512Mi
              cpu: "1"
            requests:
              memory: 256Mi
              cpu: "0.2"
          ports:
            - containerPort: 4004
          readinessProbe:
            httpGet:
              path: /
              port: 4004
            initialDelaySeconds: 20
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /
              port: 4004
            initialDelaySeconds: 20
            periodSeconds: 5
          env:
            - name: SERVICE_BINDING_ROOT
              value: /bindings
            - name: PORT
              value: "4004"
            - name: APPLICATION_NAME
              value: ${NAME_APP}-srv
            - name: APPLICATION_URI
              value: ${NAME_APP}-srv
          volumeMounts:
            - name: auth
              readOnly: true
              mountPath: /bindings/auth/
            - name: db
              readOnly: true
              mountPath: /bindings/db/
            # - name: destination
            #   readOnly: true
            #   mountPath: /bindings/destination/
            # - name: connectivity-secret
            #   readOnly: true
            #   mountPath: /bindings/connectivity
      imagePullSecrets:
        - name: aws-ecr-auth
      volumes:
        - name: db
          secret:
            secretName: ${NAME_APP}-db
            defaultMode: 420
        - name: auth
          secret:
            secretName: ${NAME_APP}-auth
            defaultMode: 420
        # - name: destination
        #   secret:
        #     secretName: ${NAME_APP}-destination
        #     defaultMode: 420
        # - name: connectivity-secret
        #   projected:
        #     sources:
        #       - secret:
        #           name: ${NAME_APP}-connectivity-binding
        #           optional: false
        #       - secret:
        #           name: ${NAME_APP}-connectivity-binding
        #           items:
        #             - key: token_service_url
        #               path: url
        #           optional: false
        #       - configMap:
        #           name: ${NAME_APP}-connectivity-proxy-info
        #           optional: false
        #     defaultMode: 420
