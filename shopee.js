// bot.js

// =================================================================
// 1. CONFIGURAÇÕES - Altere apenas os valores abaixo
// =================================================================

const SEU_ID_AFILIADO = "18336670074"; // <-- SEU ID DE AFILIADO DA SHOPEE
const SEU_SUB_ID = "wpp-bot"; // <-- Tag para rastrear cliques (opcional)

// =================================================================
// 2. IMPORTAÇÃO DAS BIBLIOTECAS - Não precisa alterar
// =================================================================

// Importa o cliente do WhatsApp e o sistema de autenticação local
const { Client, LocalAuth } = require('whatsapp-web.js');

// Importa a biblioteca que gera o QR Code no terminal
const qrcode = require('qrcode-terminal');

// Importa a biblioteca para fazer requisições HTTP (essencial para desencurtar)
const axios = require('axios'); 

// =================================================================
// 3. LÓGICA DO BOT - O cérebro da automação
// =================================================================

console.log("Iniciando o bot...");

// 🌟 FUNÇÃO CORRIGIDA PARA DESENCURTAR O LINK 🌟
// Esta função faz uma requisição para a URL curta e captura o destino final 
// no cabeçalho 'Location', garantindo o link shopee.com.br/...
async function getFinalUrl(shortUrl) {
    try {
        const response = await axios.get(shortUrl, {
            // Não segue redirecionamentos
            maxRedirects: 0, 
            // Permite que status de redirecionamento (3xx) não causem erro no try
            validateStatus: function (status) {
                return status >= 200 && status < 400; 
            },
        });

        // Caso a resposta seja um redirecionamento (301 ou 302) e o axios a capturou sem erro
        if (response.status === 301 || response.status === 302) {
             if (response.headers.location) {
                 return response.headers.location;
             }
        }
        
        // Se a requisição deu 200 ou não foi redirecionamento, retorna o link original
        return shortUrl; 

    } catch (error) {
        // Geralmente, o redirecionamento com maxRedirects: 0 cai no catch.
        // Capturamos o URL de destino do cabeçalho Location do erro.response
        if (error.response && error.response.headers && error.response.headers.location) {
             return error.response.headers.location;
        }

        console.error("Erro ao desencurtar URL (Falha ao obter Location):", error.message);
        // Em caso de falha total, retorna o link original para que algo seja enviado.
        return shortUrl; 
    }
}


// Inicializa o cliente do WhatsApp. 
const client = new Client({
    authStrategy: new LocalAuth()
});

// Evento disparado quando o QR Code é gerado
client.on('qr', qr => {
    console.log("QR Code recebido! Escaneie com seu celular.");
    qrcode.generate(qr, { small: true });
});

// Evento disparado quando a conexão é bem-sucedida
client.on('ready', () => {
    console.log("Bot conectado e pronto para trabalhar!");
});

// Evento disparado a cada nova mensagem recebida
client.on('message', async msg => {
    
    // Verifica se a mensagem contém qualquer um dos domínios da Shopee
    if (msg.body && (msg.body.includes('shopee.com.br') || msg.body.includes('br.shp.ee'))) {
        console.log(`Link da Shopee detectado na mensagem de: ${msg.from}`);

        // Expressão regular para encontrar a URL (inclui os dois domínios)
        const shopeeDomainsRegex = /(https?:\/\/[^\s]*(shopee\.com\.br|br\.shp\.ee)[^\s]*)/;
        const foundUrlMatch = msg.body.match(shopeeDomainsRegex);

        if (foundUrlMatch) {
            const originalUrl = foundUrlMatch[0];
            let finalUrl = originalUrl;

            // 🌟 TENTA OBTER O LINK LONGO (shopee.com.br) 🌟
            if (originalUrl.includes('br.shp.ee')) {
                console.log(`Tentando desencurtar: ${originalUrl}`);
                finalUrl = await getFinalUrl(originalUrl);
                console.log(`URL final obtida: ${finalUrl}`);
                
                // Opcional: Verifica se o link foi desencurtado corretamente
                if (!finalUrl.includes('shopee.com.br')) {
                    console.log("Atenção: A URL final ainda não é shopee.com.br. O link de afiliado pode falhar.");
                }
            }

            // Remove quaisquer parâmetros existentes no link final (ex: ?...&...)
            const baseUrl = finalUrl.split('?')[0];

            // Constrói o seu novo link de afiliado
            const affiliateLink = `${baseUrl}?af_id=${SEU_ID_AFILIADO}&sub_id1=${SEU_SUB_ID}`;

            console.log(`Link processado: ${affiliateLink}`);

            // Responde à mensagem original com o link de afiliado
            await msg.reply(affiliateLink);
        }
    }
});

// Inicia o cliente para começar todo o processo
client.initialize();