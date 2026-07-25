# syntax=docker/dockerfile:1

FROM node:20-alpine3.20 AS runtime
WORKDIR /app

COPY app/ /app/

RUN chown -R node:node /app

ENV NODE_ENV=production \
    PORT=3000

USER node
EXPOSE 3000

CMD ["node", "server.js"]
