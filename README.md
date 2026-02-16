# 🏎️ Car Alert Service - @iwannabuybrasil

Sistema automatizado de alertas de carros usando OpenClaw + WhatsApp + Stripe

## 🎯 O que é?

Serviço de assinatura que monitora Mercado Livre, OLX e WebMotors e envia alertas personalizados de carros esportivos direto no WhatsApp dos clientes.

## 💰 Modelo de Negócio

- **Basic**: R$ 29/mês - 1 alerta, busca 2x/dia
- **Pro**: R$ 49/mês - 3 alertas, busca 4x/dia, análise FIPE
- **Premium**: R$ 99/mês - Ilimitado, busca hourly, suporte prioritário

## 📁 Estrutura do Projeto

```
car-alert/
├── workspace/           # OpenClaw workspace
│   ├── MEMORY.md       # Índice de clientes
│   └── memory/
│       ├── clients/    # Dados dos clientes
│       └── cars/       # Cache de carros alertados
├── skills/             # Skills OpenClaw
│   ├── car-alert-bot/  # Bot de atendimento
│   ├── car-monitor/    # Sistema de busca
│   └── stripe-integration/  # Pagamentos
├── docs/               # Documentação
└── config/             # Configurações

```

## 🚀 Quick Start

### 1. Configurar OpenClaw

```bash
# Apontar workspace para este diretório
openclaw config set agents.defaults.workspace "C:\Users\Victus\Desktop\car-alert\workspace"

# Reiniciar gateway
openclaw gateway restart
```

### 2. Testar Bot

```bash
# Enviar mensagem teste
openclaw message send --channel whatsapp --target +554196619309 --message "QUERO"
```

### 3. Configurar Stripe

- Criar produtos (Basic, Pro, Premium)
- Configurar webhook para: `http://localhost:18789/webhooks/stripe`
- Copiar Payment Links

## 📊 Status Atual

- [x] Estrutura de diretórios criada
- [ ] OpenClaw configurado
- [ ] Bot de atendimento implementado
- [ ] Sistema de busca implementado
- [ ] Stripe integrado
- [ ] Testes end-to-end
- [ ] Lançamento beta

## 🛠️ Tecnologias

- **OpenClaw**: Core do bot e automação
- **WhatsApp**: Canal de comunicação
- **Stripe**: Pagamentos e assinaturas
- **Mercado Livre API**: Busca de carros
- **Node.js**: Scripts de monitoramento

## 📈 Metas

- **Semana 1**: MVP funcionando, 10 beta testers
- **Mês 1**: 25 assinantes pagos, R$ 1.000 MRR
- **Mês 3**: 80 assinantes, R$ 3.500 MRR
- **Mês 6**: 180 assinantes, R$ 8.000 MRR

## 📚 Documentação

- [Guia de Implementação](docs/IMPLEMENTATION-GUIDE.md)
- [Projeções Financeiras](docs/FINANCIAL-PROJECTION.md)
- [Manual do Bot](skills/car-alert-bot/README.md)
- [Fluxo Operacional](docs/FLOW.md)
- [Guia de Setup](docs/SETUP.md)
- **[Status Detalhado](STATUS.md)** ⭐

## ⚡ Próximos Passos Imediatos

### Opção 1: Facebook Marketplace (Recomendado)

```powershell
cd skills\facebook-marketplace-search
node facebook-login.js  # Fazer login e salvar cookies
node test-search.js     # Testar busca
node alert-job.js       # Executar job de alertas
```

### Opção 2: Implementar OLX (Mais Rápido)

OLX não requer autenticação e é mais fácil de scraper. Pode ser uma alternativa melhor para MVP.

### Decisão Necessária

**Escolha a fonte de dados antes de continuar:**
- 📘 Facebook Marketplace (requer login manual, mas tem muitos anúncios)
- 🟢 OLX (mais simples, implementação em 1 hora)
- 🔵 Mercado Livre (bloqueado por anti-bot, difícil)

Veja detalhes completos em [STATUS.md](STATUS.md)

## 🤝 Contato

@iwannabuybrasil - Instagram
+55 41 96619309 - WhatsApp

---

**Status**: 🟡 Em Desenvolvimento  
**Última atualização**: 16/02/2026
