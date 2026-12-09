# Rendinha — Análise e arquitetura inicial

Documento de partida (v1). Cobre o sistema inteiro, mas a primeira entrega é o frontend (`fi-rendinha-web`).

## 1. Achados que mudam a arquitetura

### 1.1. A SN Auth API exige `x-api-key` em todas as rotas de customer

`POST /customers/login`, `/register`, `/2fa/init`, `/2fa/verify`, `/forgot-password`, `/refresh`, `/logout` e `GET /customers/me` só respondem com o header `x-api-key`, que é um segredo do projeto.

Consequência: **o navegador nunca pode chamar a SN Auth direto**, senão a chave vai no bundle.

| Alternativa                                                                                    | Prós                                                                                      | Contras                           |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------- |
| **BFF: o front chama `fi-rendinha-api`, que repassa para a SN Auth com a chave** (recomendada) | Chave nunca sai do servidor; a API do Rendinha já precisa validar o JWT de qualquer jeito | Uma camada a mais de rotas na API |
| Front chama a SN Auth direto                                                                   | Menos código                                                                              | Vaza a chave; inviável            |

Enquanto a `fi-rendinha-api` não existe: o proxy do Vite faz o papel do BFF. `/auth/store/*` e `/auth/customer/*` vão para a SN Auth com o `x-api-key` de cada projeto, lido de `.env.local` (`SN_AUTH_URL` e `SN_AUTH_API_KEY`; `SN_AUTH_STORE_API_KEY` e `SN_AUTH_CUSTOMER_API_KEY` são opcionais e, quando existem, valem só para aquele tipo de conta, ver `.env.example`). Com uma chave só, loja e cliente ficam no mesmo projeto da SN Auth: o mesmo e-mail serve para os dois lados.. Sem o prefixo `VITE_`, as chaves ficam só no processo do dev server e nunca entram no bundle. O front já fala com `/auth/*`, igual ao que o BFF vai expor.

### 1.2. A SN Auth só guarda nome, e-mail e senha

Não há telefone, endereço nem papel (loja/cliente). Esses dados vivem no banco do Rendinha, ligados ao `id` do customer da SN Auth (`authUserId`).

### 1.3. Contas separadas para loja e cliente (decidido)

Loja e cliente são **projetos diferentes na SN Auth**, cada um com a própria chave: o mesmo e-mail pode ter uma conta de cliente e outra de loja, com senhas independentes. No front isso vira duas sessões guardadas lado a lado (`stores/session`, chave por `AccountType`), telas de login próprias (`/entrar` e `/painel/entrar`) e dois proxies. Entrar como cliente não abre o painel, e vice-versa.

O nome do cliente também fica no perfil do Rendinha (`CustomerProfile.name`): a SN Auth não tem rota para alterá-lo, e é ele que vai para os pedidos e para a mensagem do WhatsApp. No primeiro acesso, o perfil nasce com o nome do cadastro da SN Auth.

## 2. Ambiguidades e decisões propostas

| #   | Ponto em aberto                                 | Proposta                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Quais produtos aparecem na página pública?      | Produtos **ativos** que estão no **cardápio ativo**. Sem cardápio ativo, a página mostra "Cardápio indisponível no momento".                                                                                                                                                                                                                                                                                                                                                                                                              |
| 2   | Pedido com loja fechada                         | Carrinho funciona; **finalizar é bloqueado** com loja fechada (validado de novo no servidor).                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 3   | Fluxo após "Preparado"                          | Todas as modalidades: `Preparado → Entregue → Finalizado`. "Entregue" = chegou ao cliente (no balcão, na mesa ou no endereço). "Finalizado" = loja encerrou o pedido (pagamento combinado). Textos mudam por modalidade e por quem vê.                                                                                                                                                                                                                                                                                                    |
| 4   | Taxa de entrega                                 | Decidido: taxa por distância. A loja define valor fixo + valor por km + distância máxima. A distância é a linha reta (haversine) entre o ponto da loja e o endereço geocodificado, vezes 1,3 para aproximar o trajeto de rua; a taxa arredonda para cima em múltiplos de R$ 0,50. Fora do raio, a entrega é recusada. O servidor recalcula ao criar o pedido. Hoje o geocoding é simulado; trocar por geocoding real (Nominatim ou Google) e, se precisar, por distância de rota (OSRM ou Google Distance Matrix) muda só o `distanceKm`. |
| 5   | Intervalos que viram o dia (ex.: 22:00–02:00)   | Permitidos: `fim < início` significa "termina no dia seguinte". O cálculo de "aberto agora" olha o dia atual e os intervalos noturnos do dia anterior.                                                                                                                                                                                                                                                                                                                                                                                    |
| 6   | Fuso horário                                    | Cada loja tem um fuso IANA (padrão `America/Sao_Paulo`). Aberto/fechado é calculado no fuso da loja, nunca no do navegador.                                                                                                                                                                                                                                                                                                                                                                                                               |
| 7   | Carrinho anônimo                                | **`localStorage`, um carrinho por loja** (chave pelo slug). Guarda só `productId` e quantidade; preço exibido vem do catálogo atual e o servidor recalcula tudo no checkout. Sem infraestrutura nova; o carrinho sobrevive ao login porque não depende do usuário. Alternativa (carrinho no servidor com token anônimo) só faz sentido se precisar sincronizar entre dispositivos.                                                                                                                                                        |
| 8   | Telefone do cliente                             | Obrigatório antes do primeiro pedido (pedido no próprio checkout se faltar). Guardado no perfil do Rendinha.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 9   | Capacidade de atendimento simultâneo (serviços) | `capacity` por loja (padrão 1): quantos agendamentos podem se sobrepor.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 10  | Granularidade da agenda                         | Horários oferecidos a cada 15 min (configurável: 15/30/60). Um horário só aparece se `início + duração` cabe inteiro num intervalo configurado.                                                                                                                                                                                                                                                                                                                                                                                           |
| 11  | "Horário temporariamente reservado"             | Agendamento em "Aguardando aprovação" **ocupa** o horário. Se a loja não responder até o início do horário, expira e libera.                                                                                                                                                                                                                                                                                                                                                                                                              |
| 12  | Status do agendamento                           | `Aguardando aprovação → Confirmado / Recusado / Cancelado pelo cliente`; `Confirmado → Concluído / Cancelado pela loja / Não compareceu`.                                                                                                                                                                                                                                                                                                                                                                                                 |
| 13  | Módulo de serviços desligado                    | Duas chaves: flag global do sistema (`VITE_FEATURE_SERVICES`) e um toggle por loja. Desligado, as rotas e menus de serviços nem são montados.                                                                                                                                                                                                                                                                                                                                                                                             |
| 14  | Valores monetários                              | Inteiros em centavos em todo o sistema; formatação `pt-BR` só na tela.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 15  | Mensagem da loja no WhatsApp                    | O template usa `{nome}` duas vezes; internamente vira `{nomeCliente}` e `{nomeLoja}` para não haver ambiguidade.                                                                                                                                                                                                                                                                                                                                                                                                                          |

## 3. Atualização da lista de pedidos

| Estratégia                                               | Prós                                                                                                                        | Contras                                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Polling a cada 30 s com TanStack Query** (recomendada) | Zero infraestrutura; pausa sozinho com a aba em segundo plano e refaz ao voltar o foco; custo de uma query paginada simples | Até 30 s de atraso                                                                 |
| SSE                                                      | Tempo real, uma conexão por painel aberto                                                                                   | Conexões longas no servidor/proxy, reconexão, escala horizontal precisa de pub/sub |
| WebSocket                                                | Bidirecional                                                                                                                | Complexidade sem necessidade: o painel só recebe                                   |

30 s em vez de 60 s porque um pedido novo esperando aprovação é o momento crítico da loja, e o custo com a aba oculta é zero. Implementado com `refetchInterval: 30_000` e `refetchIntervalInBackground: false` nas listas de pedidos e agendamentos (painel e área do cliente), mais um botão "Atualizar agora". A troca para SSE mexe só nessas queries: o evento do servidor invalida a mesma chave do TanStack Query.

## 4. Modelagem inicial do banco (para a `fi-rendinha-api`)

```text
CustomerProfile    authUserId PK, phone, address (street, number, complement, district, city, zip), updatedAt
Store              id, ownerId (authUserId) UNIQUE, slug UNIQUE, name, description, phone, address,
                   timezone, openingMode (OPEN | CLOSED | SCHEDULE), servicesEnabled,
                   dineInEnabled, pickupEnabled, deliveryEnabled, deliveryFeeCents,
                   serviceCapacity, serviceSlotMinutes, createdAt, updatedAt
OpeningInterval    id, storeId, scope (STORE | SERVICES), weekday (0-6), startMinute, endMinute

Category           id, storeId, name                      UNIQUE(storeId, name)
Tag                id, storeId, name                      UNIQUE(storeId, name)
Product            id, storeId, name, description, priceCents, active, createdAt, updatedAt
ProductCategory    productId, categoryId                  PK(productId, categoryId)
ProductTag         productId, tagId                       PK(productId, tagId)
Menu               id, storeId, name, description?, active
                   índice único parcial: um active = true por storeId (ou checagem na transação)
MenuProduct        menuId, productId                      PK(menuId, productId)

Order              id, number (sequencial por loja), storeId, customerId,
                   storeNameSnapshot, customerNameSnapshot, customerPhoneSnapshot,
                   fulfillment (DINE_IN | PICKUP | DELIVERY), deliveryAddressSnapshot?,
                   subtotalCents, deliveryFeeCents, totalCents, status, createdAt
OrderItem          id, orderId, productId, nameSnapshot, descriptionSnapshot,
                   unitPriceCents, quantity, subtotalCents
OrderStatusEvent   id, orderId, fromStatus?, toStatus, actor (STORE | CUSTOMER | SYSTEM), actorId, createdAt

Service            id, storeId, name, description, priceCents, durationMinutes, active
Appointment        id, number, storeId, customerId, serviceId,
                   storeNameSnapshot, customerNameSnapshot, customerPhoneSnapshot,
                   serviceNameSnapshot, serviceDescriptionSnapshot, priceCentsSnapshot,
                   durationMinutesSnapshot, startsAt (UTC), endsAt (UTC), status, createdAt
AppointmentStatusEvent  id, appointmentId, fromStatus?, toStatus, actor, actorId, createdAt
```

Regras transacionais: criar pedido (revalida produtos/cardápio/modalidade/loja aberta, recalcula valores, grava snapshot e o primeiro evento); ativar cardápio (desativa o anterior e ativa o novo na mesma transação); reservar horário (`SELECT ... FOR UPDATE` nos agendamentos sobrepostos e checa `capacity`).

## 5. Frontend

### 5.1. Stack

Mesma do `sn-auth-web`, para o usuário não manter dois estilos: React 19 + Vite+, TanStack Router (rotas por arquivo), TanStack Query (cache, polling), TanStack Form + zod (validação), zustand (sessão e carrinho), Mantine (componentes base, encapsulados em `components/ui` quando ganham comportamento próprio).

### 5.2. Mapa de rotas

```text
/                                   início: o que é o Rendinha, entrar, criar loja
/entrar  /cadastro  /recuperar-senha
/loja/cardapio/$slug                página pública: título e descrição próprios, aberto/fechado, cardápio
/loja/servicos/$slug                serviços e agendamento (se habilitado), título e descrição próprios
/loja/carrinho/$slug
/loja/finalizar/$slug               exige login; volta para cá após entrar; cota a entrega pelo endereço

/conta/dados                        cliente: nome, telefone, endereço (e-mail só leitura)
/conta/pedidos   /conta/pedidos/$orderId
/conta/agendamentos   /conta/agendamentos/$appointmentId

/painel/entrar  /painel/cadastro  /painel/recuperar-senha
# menu lateral em três seções: Produtos, Serviços (some com o módulo desligado) e Loja
# Produtos
/painel/pedidos                     lista com polling + ações por status
/painel/cardapios  /painel/cardapios/$menuId/produtos   tela de duas colunas
/painel/produtos  /painel/categorias  /painel/tags
/painel/horarios                    modo (aberto/fechado/conforme) + 7 dias
/painel/atendimento                 consumo, retirada e entrega (fixo + por km, raio)
/painel/cardapios/pagina            título e descrição da página do cardápio
# Serviços
/painel/agendamentos  /painel/servicos  /painel/servicos/agenda
/painel/servicos/pagina             título e descrição da página de serviços
# Loja
/painel/loja                        nome, slug, WhatsApp, endereço, fuso, ponto no mapa
```

### 5.3. Organização

```text
src/
    api/                  um módulo por recurso: funções + tipos (contratos da futura API)
        mock/             banco falso em memória + latência; aplica as mesmas regras de domain/
        auth/             SN Auth real pelo proxy, com refresh automático do token
    domain/               regras puras e centralizadas, sem React:
        status-machine/   máquina de status genérica (transições por ação e por quem age)
        order-status/     transições do pedido + textos por (status, modalidade, quem vê)
        appointment-status/
        opening-hours/    "está aberto agora?" com fuso, madrugada, vários intervalos
        availability/     horários livres de um serviço num dia (duração, passo, capacidade)
        cart/             subtotal, taxa e total estimados do carrinho
        whatsapp/         links wa.me com as mensagens padrão
        money/            centavos e reais, formatação pt-BR
    stores/               zustand: sessões (loja e cliente), carrinhos por loja
    components/ui/        status-badge, status-actions, confirm-dialog, query-state, quantity-stepper...
    components/<feature>/ auth, order-summary, cart-totals, delivery-address-fields
    routes/               páginas (TanStack Router); componentes de uma área ficam em -components/
        painel/_app/-components/   product-create-form, product-edit-form, product-remove-confirm,
                                   o mesmo trio para category, tag, menu e service; order-detail...
```

### 5.4. Sem backend ainda

Só o login é real (SN Auth pelo proxy, seção 1.1). Todo o resto passa por `api/`, que hoje usa `api/mock`: um banco **em memória** com uma loja de exemplo (`/loja/cardapio/doceria-da-ana`), pedidos e agendamentos, e 350 ms de latência artificial. Recarregar a página volta tudo ao estado inicial. O mock aplica as mesmas regras de `domain/` que a API vai aplicar (revalidação no checkout, snapshot, transições permitidas, conflito de horário), e todo usuário logado enxerga a mesma loja e o mesmo cliente de exemplo. Quando a `fi-rendinha-api` existir, só a implementação de `api/` muda.

Ainda não feito: expiração automática do agendamento pendente (decisão 11) e a tela de criar loja para uma conta de loja nova.

### 5.5. Rodando

1. Copie `.env.example` para `.env.local` e preencha a URL da SN Auth e as duas chaves (projeto de lojas e projeto de clientes).
2. Suba a SN Auth API.
3. `vp dev`. Sem a SN Auth no ar, as páginas públicas e o carrinho funcionam; login, cadastro e as áreas logadas não.
