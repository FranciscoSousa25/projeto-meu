# Reserved Park

Reserved Park e uma aplicacao web para gerenciar reservas de estacionamento usando Firebase Authentication e Cloud Firestore. Usuarios podem criar contas, explorar estacionamentos disponiveis, confirmar reservas e manter o perfil atualizado.

## Funcionalidades
- Autenticacao por email/senha usando Firebase.
- Dashboard protegido com roteamento client-side entre **Inicio**, **Minhas Reservas** e **Perfil**.
- Catalogo de estacionamentos com cards detalhados, atalhos de filtro e modal de reserva com calculo de tempo/valor.
- Persistencia das reservas em `reservas/{reservaId}` e dos perfis em `profiles/{uid}` no Firestore.
- Edicao de perfil com dados pessoais e veiculo, sincronizados com a sidebar.
- Feedback visual: loaders, mensagens de sucesso/erro e bloqueio de formularios durante operacoes assincronas.

## Estrutura do Projeto
```
root/
|-- index.html                     # Login page
|-- register.html                  # Account creation page
|-- dashboard.html                 # Authenticated shell (sidebar + content)
|-- css/
|   |-- login.css                  # Shared styles for login/register
|   |-- style.css                  # Base layout and sidebar
|   |-- inicio.css                 # Styles used by inicio.js
|   |-- vagas.css                  # Styles for reservations list
|   `-- perfil.css                 # Styles for profile page and modals
|-- imagens/                       # Static assets (icons, photos)
|-- js/
|   |-- firebase-config.example.js # Template for Firebase config
|   |-- firebase-config.js         # Real Firebase config (ignored in VCS)
|   |-- firebase.js                # Firebase app/auth/firestore bootstrap
|   |-- script.js                  # Dashboard router and auth guard
|   |-- loading.js                 # Splash/loader control
|   |-- login.js / register.js     # Public-page controllers
|   |-- inicio.js                  # Parking cards + reservation modal
|   |-- vagas.js                   # Reservation list grouped by status
|   |-- perfil.js                  # Profile rendering and editing
|   |-- data/estacionamentos.js    # Static parking catalog
|   `-- services/                  # Reusable service layer
|       |-- authService.js
|       |-- reservaService.js
|       `-- profileService.js
```

## Stack
- HTML5 + CSS3 (sem framework de UI)
- JavaScript puro com ES modules
- Firebase Web SDK v11 (Auth + Cloud Firestore)
- Qualquer servidor HTTP estatico (nao requer bundler)

## Configuracao
1. **Clone** este repositorio e abra a pasta `ProjetoRP`.
2. **Crie** um projeto Firebase com Authentication e Firestore habilitados.
3. **Cadastre** um app web no console Firebase para obter o objeto `firebaseConfig`.
4. **Copie** o template de configuracao:
   ```bash
   cp js/firebase-config.example.js js/firebase-config.js
   ```
5. **Atualize** `js/firebase-config.js` com os valores reais.
6. **Configure** as regras do Firestore (Firestore Database -> Rules):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /profiles/{profileId} {
         allow create, read, update, delete: if request.auth != null
                                             && request.auth.uid == profileId;
       }

       match /reservas/{reservaId} {
         allow create: if request.auth != null
                       && request.auth.uid == request.resource.data.userId;

         allow read, update, delete: if request.auth != null
                                     && request.auth.uid == resource.data.userId;
       }

       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
7. **Ative** o login por email/senha (Authentication -> Sign-in method) e crie usuarios de teste se quiser.

## Execucao Local
Use qualquer servidor estatico; dois exemplos:

### Node.js (`serve`)
```bash
npm install -g serve
serve .
```
Depois abra `http://localhost:3000/index.html`.

### VS Code Live Server
1. Instale a extensao **Live Server**.
2. Abra `index.html` e clique em **Go Live**.

> Nao abra os arquivos via `file://`; o Firebase exige origem HTTP.

## Fluxo de Uso
1. Acesse `index.html`, faca login ou crie uma conta.
2. Depois da autenticacao, o app redireciona para `dashboard.html`:
   - **Inicio**: cards renderizados por `js/inicio.js` com modal de reserva. Confirmar chama `salvarReserva()` e grava no Firestore.
   - **Minhas Reservas**: `js/vagas.js` consulta `reservas` filtrando pelo `userId` autenticado e separa futuras e passadas.
   - **Perfil**: `js/perfil.js` carrega `profiles/{uid}` e permite editar dados pessoais e do veiculo.
3. `js/script.js` observa o estado de autenticacao, faz logout e alterna entre as paginas.
4. `js/loading.js` controla o loader inicial.

## Dicas e Proximos Passos
- Adicione `js/firebase-config.js` ao `.gitignore` antes de versionar.
- Aplique mascaras/formatacao para CPF, telefone e placa conforme a necessidade.
- Considere publicar em Firebase Hosting, Vercel, Netlify etc. e liberar o dominio no Firebase Authentication.
- Substitua `js/data/estacionamentos.js` por dados dinamicos (Firestore ou API) quando houver backend.

## Suporte
Sinta-se livre para adaptar este README conforme a necessidade do time. Boas reservas!
