# --- Stage 1: Build ---
FROM node:22-alpine AS builder

WORKDIR /app

# Copia i file di dipendenze
COPY package*.json ./

# Installa le dipendenze
RUN npm install

# Copia il codice sorgente
COPY . .

# Argomenti di build per le variabili d'ambiente (necessari per Vite durante la build)
# Possono essere passati con --build-arg
ARG GEMINI_API_KEY
ARG REACT_APP_IS_PROD=true
ARG NOINDEX
ARG AI_BASE_URL
ARG AI_API_KEY
ARG AI_MODEL
ARG SITE_URL

# Imposta le variabili d'ambiente per il processo di build
ENV GEMINI_API_KEY=$GEMINI_API_KEY
ENV REACT_APP_IS_PROD=$REACT_APP_IS_PROD
ENV NOINDEX=$NOINDEX
ENV AI_BASE_URL=$AI_BASE_URL
ENV AI_API_KEY=$AI_API_KEY
ENV AI_MODEL=$AI_MODEL
ENV SITE_URL=$SITE_URL

# Esegue la build (crea la cartella /dist)
RUN npm run build

# --- Stage 2: Production ---
FROM node:22-alpine

WORKDIR /app

# Copia i file buildati dallo stage precedente e il server statico custom
# (fallback SPA + content negotiation Markdown for Agents su Accept: text/markdown)
COPY --from=builder /app/dist ./dist
COPY server.cjs ./server.cjs

# Variabile per la porta
ENV PORT=5173

# Espone la porta
EXPOSE 5173

# Avvia il server statico sulla porta specificata
CMD ["node", "server.cjs"]
