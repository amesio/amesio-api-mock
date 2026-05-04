# syntax=docker/dockerfile:1.2

#
# Copyright (c) Amesio <support@amesio.com>
#

FROM node:24-alpine

WORKDIR /app

COPY package.json ./

RUN npm install

COPY index.ts ./

EXPOSE 3003

CMD ["npm", "start"]
