# syntax=docker/dockerfile:1.2

#
# Copyright (c) Amesio <support@amesio.com>
#

FROM node:26-alpine

WORKDIR /app

COPY package.json ./

RUN npm install

COPY index.ts ./

RUN npm run build

# The server binds loopback unless told otherwise; in the container that would
# make the published port unreachable.
ENV MOCK_SERVER_HOST=0.0.0.0

EXPOSE 3003

CMD ["node", "dist/index.js"]
