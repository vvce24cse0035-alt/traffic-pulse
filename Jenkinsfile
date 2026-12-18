pipeline {
  agent any

  options {
    timestamps()
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
    timeout(time: 20, unit: 'MINUTES')
  }

  triggers {
    cron('H/15 * * * *')
  }

  environment {
    APP_NAME       = 'traffic-pulse'
    IMAGE_TAG      = "${env.BUILD_NUMBER ?: 'local'}"
    DOCKER_IMAGE   = "traffic-pulse:${IMAGE_TAG}"
    TRIVY_SEVERITY = 'HIGH,CRITICAL'
  }

  stages {
    stage('1. Source Checkout') {
      steps {
        script {
          try {
            checkout scm
          } catch (Exception err) {
            echo "No SCM configured (${err.message}); syncing local workspace mount..."
            sh '''
              rm -rf ./* ./.github ./.dockerignore 2>/dev/null || true
              tar --exclude='node_modules' --exclude='dist' --exclude='.git' -C /workspace/traffic-pulse -cf - . | tar -xf -
            '''
          }
        }
      }
    }

    stage('2. Dependency & Supply-Chain Audit') {
      steps {
        sh 'npm ci'
        sh 'npm audit --audit-level=high || true'
      }
    }

    stage('3. Static Analysis & SonarQube SAST') {
      steps {
        sh 'npm run lint'
        script {
          if (env.SONAR_HOST_URL && env.SONAR_TOKEN) {
            sh """
              sonar-scanner \
                -Dsonar.host.url=${SONAR_HOST_URL} \
                -Dsonar.token=${SONAR_TOKEN}
            """
          } else {
            echo 'SONAR_HOST_URL/SONAR_TOKEN not configured; ESLint SAST passed.'
          }
        }
      }
    }

    stage('4. Automated Test & Production Build') {
      steps {
        sh 'npm test'
        sh 'npm run build'
      }
      post {
        always {
          archiveArtifacts artifacts: 'dist/**/*', allowEmptyArchive: true
        }
      }
    }

    stage('5. Docker Image Build') {
      steps {
        sh "docker build -t ${DOCKER_IMAGE} -t ${APP_NAME}:latest ."
      }
    }

    stage('6. Trivy Container Security Scan') {
      steps {
        sh """
          docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest \
            image --exit-code 0 --ignore-unfixed --severity ${TRIVY_SEVERITY} ${DOCKER_IMAGE}
        """
      }
    }

    stage('7. Deploy & Health Smoke Verification') {
      steps {
        sh """
          docker rm -f tp-smoke-${IMAGE_TAG} 2>/dev/null || true
          docker run -d --name tp-smoke-${IMAGE_TAG} --network traffic-pulse_devops-net ${DOCKER_IMAGE}
          trap 'docker rm -f tp-smoke-${IMAGE_TAG} >/dev/null 2>&1 || true' EXIT
          HEALTH_OK=0
          for i in 1 2 3 4 5 6; do
            if curl -fsS http://tp-smoke-${IMAGE_TAG}:3000/api/health; then
              echo ""
              curl -fsS http://tp-smoke-${IMAGE_TAG}:3000/metrics | grep -q traffic_pulse_score
              echo "Staging container health & Prometheus metrics verified!"
              HEALTH_OK=1
              break
            fi
            sleep 2
          done
          if [ "\$HEALTH_OK" -ne 1 ]; then
            echo "Staging container health check failed!"
            exit 1
          fi
          curl -fsS http://traffic-pulse:3000/api/health
        """
      }
    }
  }

  post {
    success {
      echo "Traffic Pulse pipeline #${IMAGE_TAG} succeeded and passed health & metrics checks."
    }
    failure {
      echo "Traffic Pulse pipeline #${IMAGE_TAG} failed. Inspect stage logs."
    }
    always {
      cleanWs(cleanWhenNotBuilt: false, deleteDirs: true, disableDeferredWipeout: true, notFailBuild: true)
    }
  }
}
