FROM denoland/deno:alpine-2.4.3

WORKDIR /app

COPY deno.json deno.lock* ./
RUN deno install

COPY . .
RUN deno cache app-run.js

EXPOSE 8000

CMD ["run", "--allow-env", "--allow-net", "app-run.js"]
