# New Sport

Sistema da locadora de videogame: consoles por hora, fila de espera, tempo guardado, reservas, mercadorias, consumo, relatório e ranking de clientes.

Este repositório tem só o código. Os dados da loja ficam no Firebase (Firestore) e só aparecem para quem entra com o login autorizado. Nunca coloque aqui cópias de segurança, nomes de clientes ou senhas.

## Arquivos

- `index.html`: telas e regras do sistema.
- `nuvem.js`: login, ligação com o Firebase, aviso de internet e cópia de segurança. Ao mudar, aumente o número em `nuvem.js?v=1` no `index.html`, para os celulares não usarem a versão antiga.
- `firebase-*-compat.js`: bibliotecas do Firebase, sem alteração.

O código `apiKey` do Firebase que está em `nuvem.js` é público por natureza e não é senha. Quem protege os dados são o login e as regras do Firestore, que liberam só os usuários autorizados.
