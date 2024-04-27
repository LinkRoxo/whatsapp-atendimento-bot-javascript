// Suporta ES6
// import { create, Whatsapp } from '@wppconnect-team/wppconnect';
const wppconnect = require('@wppconnect-team/wppconnect');
const fs = require('fs');

var nome_empresa = "Mercadinho do Condomínio"

var ola = "Ola, eu sou o robo de atendimentos do " + nome_empresa + "! Para atendimento digite *1*! Para registrar sua facial digite *2*! Para pagamento em pix digite *3*!";

var maior_menor = "Digite *+18* para cadastro de maior de idade ou *-18* para cadastro de menores";

var texto_maior = `
Para realizar seu cadastro, precisamos de uma foto do seu rosto ou selfie, foto do seu documento frente e verso (CNH ou RG), condomínio, quadra e lote.

Observações sobre a selfie:
1. Tire sua foto em um local iluminado.
2. Caso utilize óculos de grau, a foto pode ser feita com ele, pois a facial reconhecerá de acordo como está na foto enviada.
3. Não utilizar acessórios que escondam alguma parte do rosto.
`

var texto_menor = `
Para realizar o cadastro de menores de idade, o processo deve ser feito pelo WhatsApp do responsável, mediante autorização. O responsável também deve estar cadastrado no sistema.

Dados necessários: 
Foto de rosto ou selfie, foto de um documento (RG), condomínio, quadra e lote.

Observações sobre a selfie:
1. Tire a foto ou selfie em um local iluminado.
2. Caso utilize óculos de grau, a foto pode ser feita com ele, pois a facial reconhecerá de acordo como está na foto enviada.
3. Não utilizar acessórios que escondam alguma parte do rosto.
`

var pix = "Para realizar o pagamento em pix, envie uma foto do terminal de compras e faça o pagamento para a chave cadastrada no estabelecimento.";

const States = {
  INICIADO: 1,
  ATENDIMENTO: 2,
  CADASTRO: 3,
  IDADE: 4,
  AGUARDANDO_FOTO: 5,
  AGUARDANDO_RG: 6,
  AGUARDANDO_COND: 7,
  PIX: 8,
  FINALIZADO: -1
}

var conversas_iniciadas = {}

function existeConversa(numero) {
  existe = false;
  for (var numero in conversas_iniciadas){
    existe = true;
  }
  return existe
}

wppconnect
  .create({
    session: 'BOT', // Nome da sessao que sera usada para iniciar o bot
    catchQR: (base64Qrimg, asciiQR, attempts, urlCode) => {
      console.log('Number of attempts to read the qrcode: ', attempts);
      console.log('Terminal qrcode: ', asciiQR);
      console.log('base64 image string qrcode: ', base64Qrimg);
      console.log('urlCode (data-ref): ', urlCode);
    },
    statusFind: (statusSession, session) => {
      console.log('Status Session: ', statusSession); // Pode retornar isLogged, notLogged, browserClose, qrReadSuccess, qrReadFail, autocloseCalled, desconnectedMobile ou deleteToken
      // Em sessao via WSS, o fechamento do servidor pode retornar "serverClose"
      console.log('Session name: ', session);
    },
    headless: true, // Executa o Chrome sem interface grafica
    devtools: false, // Abre o DevTools por padrao
    useChrome: true, // Se false, usa uma instancia de Chromium
    debug: false, // Abre uma sessao de depuracao
    logQR: true, // Exibe o QR code automaticamente no terminal
    browserWS: '', // Use se quiser informar um browserWSEndpoint
    browserArgs: [''], // Parametros extras para a instancia do navegador
    puppeteerOptions: {}, // Opcoes repassadas para o puppeteer.launch
    disableWelcome: false, // Desativa a mensagem inicial exibida pela biblioteca
    updatesLog: true, // Exibe atualizacoes automaticamente no terminal
    autoClose: 60000, // Fecha o wppconnect automaticamente durante a leitura do QR code; use 0 ou false para desativar
  })
  .then((client) => start(client))
  .catch((error) => console.log(error));

function start(client){
    console.log("BOT INICIADO!!")
    client.onMessage((message) => {
      if (existeConversa(message.from) == false) {
        client.sendText(message.from, ola);
        conversas_iniciadas[message.from] = States.INICIADO;
        console.log(conversas_iniciadas);
      }  
      else {
        //console.log(conversas_iniciadas);
        if (message.body === '1' && conversas_iniciadas[message.from] == States.INICIADO){
          client.sendText(message.from, "Você sera redirecionado para um atendente humano.");
          conversas_iniciadas[message.from] = States.ATENDIMENTO;
        }
        
        if (message.body === '2' && conversas_iniciadas[message.from] == States.INICIADO){
          client.sendText(message.from, maior_menor);
          conversas_iniciadas[message.from] = States.IDADE;
        }
        
        if (message.body === '3' && conversas_iniciadas[message.from] == States.INICIADO){
          client.sendText(message.from, pix);
          conversas_iniciadas[message.from] = States.PIX;
        }
        
        if (message.body === '+18' && conversas_iniciadas[message.from] == States.IDADE){
          client.sendText(message.from, texto_maior);
          conversas_iniciadas[message.from] = States.AGUARDANDO_FOTO;
        }
      
        if (message.body === '-18' && conversas_iniciadas[message.from] == States.IDADE){
          client.sendText(message.from, texto_menor);
          conversas_iniciadas[message.from] = States.FINALIZADO;
        }

        if (message.type === 'image' && conversas_iniciadas[message.from] == States.AGUARDANDO_FOTO) {
          client.downloadMedia(message.id).then((base64Media) => {
            // Verifique se a string base64 contém um cabeçalho de media URI
            const mediaHeaderRegex = /^data:([a-zA-Z0-9\/\+\-\.]+);base64,/;
            const match = base64Media.match(mediaHeaderRegex);
            let base64Content;
            
            if (match) {
                // Remova o cabeçalho base64 (data:image/jpeg;base64, etc.)
                base64Content = base64Media.replace(mediaHeaderRegex, '');
            } else {
                // Caso não haja um cabeçalho, trate como base64 puro
                base64Content = base64Media;
            }
    
            // Defina o caminho do arquivo local onde você deseja salvar a mídia
            const filePath = `./downloads/${message.id}.jpg`;
    
            // Converta a parte base64 para um buffer
            const buffer = Buffer.from(base64Content, 'base64');
    
            // Salve o buffer em um arquivo
            fs.writeFileSync(filePath, buffer);
    
            console.log(`Arquivo salvo em: ${filePath}`);
            client.sendText(message.from, 'Sua foto foi recebida e salva com sucesso.');
        }).catch((error) => {
            console.error('Erro ao baixar a mídia:', error);
            client.sendText(message.from, 'Houve um problema ao baixar sua foto. Tente novamente.');
        });
      }
      
    }
    })
}
