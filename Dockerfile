# 1. build: gera o dist/ com o Vite+
FROM node:26-slim AS build

WORKDIR /app

# o package.json exige essa versão do npm (devEngines)
RUN npm install -g npm@12.2.3

# --ignore-scripts: o `prepare` (vp config) instala git hooks, que não existem aqui
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY . .
RUN npm run build

# 2. produção: só o nginx servindo os arquivos estáticos e repassando o login para a SN Auth
FROM nginx:alpine

# o nginx troca ${SN_AUTH_*} do template pelas variáveis do container ao subir (docker-compose.yml da API)
COPY deploy/default.conf.template /etc/nginx/templates/default.conf.template
COPY deploy/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
