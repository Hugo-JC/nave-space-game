# LAN multiplayer — implementação

A edição atual implementa o modo cooperativo local com Node.js + Socket.IO. O servidor do anfitrião é autoritativo: valida entradas, simula movimento, disparos, inimigos, colisões, saúde, respawn, ondas e pontuação. Os clientes recebem snapshots a 20 Hz e fazem o desenho local.

O protocolo aceita no máximo dois pilotos por sala. As salas usam códigos curtos, não são persistentes e são removidas quando todos saem. A simulação limita entidades para controlar CPU e memória.

Não há matchmaking público, relay na Internet, abertura de portas do router nem transferência de dados pessoais. Para jogar fora da mesma LAN seria necessária outra arquitetura e uma análise de segurança separada.
