# The normal Sightline image plus AWS's Lambda Web Adapter, which turns Lambda events into HTTP requests.
# Build the root Dockerfile first and pass it as BASE:
#   docker build -t sightline .
#   docker build -t sightline-aws --build-arg BASE=sightline deploy/aws
ARG BASE=sightline
FROM public.ecr.aws/awsguru/aws-lambda-adapter:1.1.0 AS adapter
FROM ${BASE}
COPY --from=adapter /lambda-adapter /opt/extensions/lambda-adapter
# Stream the audit's progress, and take traffic only when /healthz answers.
ENV AWS_LWA_INVOKE_MODE=response_stream AWS_LWA_PORT=8080 AWS_LWA_READINESS_CHECK_PATH=/healthz
