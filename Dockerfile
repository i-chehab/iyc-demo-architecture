# Optional: build the static export and serve it with nginx. Not used for deployment by this demo.
# docker build -t iyc-d03-villa . && docker run --rm -p 127.0.0.1:4173:80 iyc-d03-villa
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile
COPY . .
# public origin used for Open Graph / canonical / hreflang URLs (e.g. --build-arg SITE_URL=https://example.org)
ARG SITE_URL=http://127.0.0.1:4173
ENV SITE_URL=$SITE_URL
RUN pnpm build

FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
