FROM remote-docker.artifactory.dbgcloud.io/python:3.14

ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Set proxy environment variables
ENV HTTP_PROXY=http://proxy.azu.dbgcloud.io:3128
ENV HTTPS_PROXY=http://proxy.azu.dbgcloud.io:3128
ENV NO_PROXY=.openai.azure.com,.cognitiveservices.azure.com,blob.core.windows.net,.search.windows.net,login.microsoftonline.com,.cedelgroup.com,.deutsche-boerse.de,.dbgcloud.io,.internal,.xeop.de,.svc,.local,localhost,127.0.0.1,169.254.169.254,sts.deutsche-boerse.com,.ci.dom,.devpnrad.net,.ondbag.com,.azure-automation.net,.metadata.azure.com

# Set Python Artifactory
ENV PIP_INDEX_URL="https://artifactory.dbgcloud.io/artifactory/api/pypi/dbg-bigdata-pypi/simple"
ENV UV_INDEX_URL="https://artifactory.dbgcloud.io/artifactory/api/pypi/dbg-bigdata-pypi/simple"

# Create proxy configuration for apt
RUN echo 'Acquire {' > /etc/apt/apt.conf.d/proxy.conf && \
    echo '  HTTP::proxy "http://proxy.azu.dbgcloud.io:3128";' >> /etc/apt/apt.conf.d/proxy.conf && \
    echo '  HTTPS::proxy "http://proxy.azu.dbgcloud.io:3128";' >> /etc/apt/apt.conf.d/proxy.conf && \
    echo '}' >> /etc/apt/apt.conf.d/proxy.conf

# Update and install packages
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install -y --no-install-recommends \
        curl \
        git \
        wget \
        nano && \
    rm -rf /var/lib/apt/lists/*

# Set proxy for git
RUN git config --global http.proxy http://proxy.azu.dbgcloud.io:3128

# Update CA certificates
COPY .devcontainer/proxy-ssl-interception.pem .devcontainer/zscaler-root-0.crt /usr/local/share/ca-certificates/
RUN update-ca-certificates
ENV REQUESTS_CA_BUNDLE=/etc/ssl/certs/ca-certificates.crt
ENV SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt

# Install uv
RUN curl -LsSfk https://astral.sh/uv/install.sh | sh
ENV UV_PROJECT_ENVIRONMENT=/usr/local/

WORKDIR /workspace/
