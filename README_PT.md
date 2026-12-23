# CORE BREACH — LAN CO-OP EDITION

## O que mudou

- Multiplayer cooperativo LAN para 2 pilotos, com servidor autoritativo local (Socket.IO).
- O anfitrião cria uma sala de 5 caracteres; o segundo jogador entra com o código.
- A missão partilha inimigos, projéteis, ondas e pontuação. Movimento, mira, disparo e dash são sincronizados.
- Funciona na mesma rede Wi-Fi, sem servidor público nem conta. O computador anfitrião tem de permanecer ligado.
- O modo solo, hangar, melhorias e gravação local continuam disponíveis.
- Removido o som contínuo de motor ao mover a nave. Efeitos de disparo/dash/impacto reforçados e música ambiente sintetizada discreta.
- Música e efeitos podem ser silenciados no botão de áudio (M no modo solo).
- Efeitos e entidades do modo cooperativo têm limites para reduzir uso de memória e CPU.

## Requisitos

- Windows 10/11 ou macOS/Linux com Node.js 18 ou superior.
- A primeira instalação precisa de Internet para descarregar Socket.IO. Depois, a partida LAN não precisa de Internet.
- Os dois dispositivos devem estar na mesma rede Wi-Fi/LAN. Evita redes Guest ou Wi-Fi com isolamento de clientes.

## Como iniciar no Windows

1. Extrai o ZIP para uma pasta.
2. Instala Node.js LTS de https://nodejs.org/ (se ainda não estiver instalado).
3. Faz duplo clique em `INICIAR_JOGO.bat`. Na primeira execução, o script instala a dependência de rede.
4. Mantém a janela preta aberta. O servidor mostra `http://localhost:8080` e um ou mais endereços `http://IP-LOCAL:8080`.
5. No PC anfitrião, abre `http://localhost:8080`, entra no hangar e escolhe **ABRIR COOPERATIVO** → **CRIAR SALA**.
6. No segundo dispositivo, abre no navegador o endereço LAN mostrado na janela do servidor (por exemplo `http://192.168.1.20:8080`). Entra em **ABRIR COOPERATIVO** → **ENTRAR COM CÓDIGO** e escreve o código do anfitrião.
7. Quando aparecerem 2 pilotos, o anfitrião carrega em **INICIAR MISSÃO**.

## Firewall do Windows

Na primeira execução, o Windows pode perguntar se o Node.js pode comunicar em redes. Permite apenas em **redes privadas** (a tua Wi-Fi de casa). Se a pergunta não aparecer e o segundo dispositivo não ligar, verifica se o Firewall permite Node.js na rede privada. Não abras portas do router nem publiques o endereço da tua rede.

## Teclas e telemóvel

- PC: WASD/setas para mover, rato para apontar, botão esquerdo para disparar, Espaço/Shift para dash.
- Telemóvel: dois joysticks virtuais. O esquerdo move a nave em 360°; o direito controla a direção da mira e dispara enquanto estiver pressionado. O botão DASH fica separado entre os dois lados.
- `M`: silenciar/reativar áudio no cooperativo.

## Desempenho e dados

- Servidor a 30 ticks/s e snapshots a 20 por segundo; limites de 34 inimigos e 120 projéteis por sala.
- Canvas cooperativo com escala de render limitada a 1,5×; sem bibliotecas gráficas pesadas.
- O progresso do hangar continua no `localStorage` do navegador/dispositivo. O progresso não é sincronizado entre jogadores.
- A música é gerada localmente com Web Audio, sem ficheiros de áudio pesados.

## Notas

- O modo cooperativo LAN é separado da expedição solo e tem a sua própria arena partilhada.
- O anfitrião é o servidor da sala: se fechar o jogo ou perder a rede, a missão termina.
- O modo PWA/Service Worker não é necessário para multiplayer; usa o endereço servido pelo anfitrião.
