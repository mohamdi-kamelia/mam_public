FROM node:22 as builder

WORKDIR /app
COPY . .

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

RUN pnpm install

RUN pnpm run build


FROM nginx:alpine

COPY --from=builder /app/dist/ /usr/share/nginx/webapp
COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

