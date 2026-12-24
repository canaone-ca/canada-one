FROM nginx:1.31.8-alpine
WORKDIR /usr/share/nginx/html
COPY index.html *.css *.js *.svg *.png *.webmanifest strings.json ./
COPY data/ data/
RUN chmod -R a+rX /usr/share/nginx/html
