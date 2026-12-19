FROM alpine:latest

# Define PocketBase version
ARG PB_VERSION=0.43.3

# Upgrade Alpine packages and install runtime dependencies
RUN apk upgrade --no-cache && \
    apk add --no-cache ca-certificates

# Download and unzip PocketBase, then clean up temporary tools
ADD https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_amd64.zip /tmp/pb.zip
RUN apk add --no-cache --virtual .build-deps unzip && \
    unzip /tmp/pb.zip -d /pb/ && \
    rm /tmp/pb.zip && \
    apk del .build-deps

# Create volume to persist database and files
VOLUME /pb/pb_data

EXPOSE 8090

# Copy migrations
COPY ./pb_migrations /pb/pb_migrations

# Start PocketBase
CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090"]
