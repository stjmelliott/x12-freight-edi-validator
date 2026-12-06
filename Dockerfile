FROM node:22-alpine
LABEL org.opencontainers.image.title="Strong Tower Consulting X12 Freight EDI Validator"
LABEL org.opencontainers.image.description="Zero-dependency ANSI ASC X12 204/990/214/210/997/322 freight EDI validator CLI and library by Strong Tower Consulting, LLC (est. 2008)."
LABEL org.opencontainers.image.vendor="Strong Tower Consulting, LLC"
LABEL org.opencontainers.image.url="https://strongtoweronline.com/calculators/edi-204-214-210-validator"
LABEL org.opencontainers.image.source="https://github.com/stjmelliott/x12-freight-edi-validator"
LABEL org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY package.json LICENSE README.md ./
COPY src ./src
COPY bin ./bin
ENTRYPOINT ["node", "bin/cli.mjs"]
