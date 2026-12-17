FROM node:24-alpine AS build
WORKDIR /src

COPY src/web/sgiaa-web/package.json src/web/sgiaa-web/package-lock.json ./src/web/sgiaa-web/
RUN npm ci --prefix ./src/web/sgiaa-web

COPY assets/branding ./assets/branding
COPY src/web/sgiaa-web ./src/web/sgiaa-web
WORKDIR /src/src/web/sgiaa-web
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
ENV PORT=8080 \
    API_HOST=sgiaa-api \
    API_PORT=10000

COPY --from=build /src/src/web/sgiaa-web/dist/sgiaa-web/browser /usr/share/nginx/html
COPY deploy/docker/nginx.render.conf /etc/nginx/templates/default.conf.template

EXPOSE 8080
