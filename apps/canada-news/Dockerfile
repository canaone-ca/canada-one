FROM nginx:1.31.8-alpine
WORKDIR /usr/share/nginx/html
COPY index.html *.css *.js *.svg *.png manifest.webmanifest config.json ./
COPY data/ data/
COPY art/ art/
RUN chmod -R a+rX /usr/share/nginx/html
