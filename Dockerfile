# Usa uma imagem base leve do Node.js
FROM node:20-slim

# Instala dependências do sistema e o Chromium para o Puppeteer
RUN apt-get update && apt-get install -y \
    chromium \
    # Fontes necessárias
    fontconfig \
    # Limpeza para reduzir o tamanho
    && rm -rf /var/lib/apt/lists/*

# Define o diretório de trabalho dentro do contêiner
WORKDIR /usr/src/app

# Copia os arquivos de dependência e instala
COPY package*.json ./
RUN npm install

# Copia o restante do código
COPY . .

# Comando para iniciar o bot
CMD [ "npm", "start" ]
