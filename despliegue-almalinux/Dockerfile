# Suite PDF (Monómeros) — imagen para AlmaLinux / Docker
# Usa la carpeta dist YA construida (misma marca y motores offline).
# No vuelve a compilar: no necesita internet en el build.

FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf

COPY despliegue-almalinux/nginx-docker.conf /etc/nginx/conf.d/suitepdf.conf
COPY dist/ /usr/share/nginx/html/

# Los .gz de LibreOffice no deben servirse como gzip de nginx
RUN mkdir -p /var/cache/nginx /var/run \
 && chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/run

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
