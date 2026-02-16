# Car Alert Service - Setup Guide

## 📦 Instalação

### 1. Instalar Dependências

Navegue até o diretório do scraper e instale as dependências:

```powershell
cd C:\Users\Victus\Desktop\car-alert\skills\mercadolivre-search
npm install
```

### 2. Testar Busca Manual

Execute o job de alertas manualmente para testar:

```powershell
node alert-job.js
```

Isso vai:
- Carregar todos os clientes ativos em `workspace/memory/clients/`
- Buscar carros no Mercado Livre baseado nas preferências
- Enviar alertas via WhatsApp (limitado pelo plano)
- Registrar no cache para evitar duplicatas

## ⏰ Configurar Tarefa Agendada (Windows)

### Opção 1: Task Scheduler (GUI)

1. Abra o **Task Scheduler** (Agendador de Tarefas)
2. Clique em **Create Basic Task** (Criar Tarefa Básica)
3. Configure:
   - **Nome:** Car Alert - Morning Run
   - **Descrição:** Busca carros pela manhã (8h)
   - **Trigger:** Daily at 8:00 AM
   - **Action:** Start a program
   - **Program:** `node.exe`
   - **Arguments:** `C:\Users\Victus\Desktop\car-alert\skills\mercadolivre-search\alert-job.js`
   - **Start in:** `C:\Users\Victus\Desktop\car-alert\skills\mercadolivre-search`

4. Repita para criar segunda tarefa:
   - **Nome:** Car Alert - Evening Run
   - **Trigger:** Daily at 8:00 PM

### Opção 2: PowerShell Script

```powershell
# Morning run (8h)
$action = New-ScheduledTaskAction -Execute "node.exe" `
  -Argument "C:\Users\Victus\Desktop\car-alert\skills\mercadolivre-search\alert-job.js" `
  -WorkingDirectory "C:\Users\Victus\Desktop\car-alert\skills\mercadolivre-search"

$trigger = New-ScheduledTaskTrigger -Daily -At 8:00AM

Register-ScheduledTask -TaskName "CarAlert-Morning" `
  -Action $action -Trigger $trigger `
  -Description "Car Alert Service - Morning scan at 8AM"

# Evening run (20h)
$trigger2 = New-ScheduledTaskTrigger -Daily -At 8:00PM

Register-ScheduledTask -TaskName "CarAlert-Evening" `
  -Action $action -Trigger $trigger2 `
  -Description "Car Alert Service - Evening scan at 8PM"
```

## 🧪 Testar Sistema Completo

### 1. Criar Cliente de Teste

O cliente exemplo já foi criado em:
```
workspace/memory/clients/+554196619309.md
```

### 2. Atualizar Memory Index

```powershell
cd C:\Users\Victus\Desktop\car-alert\workspace
openclaw memory index
```

### 3. Executar Busca Manual

```powershell
cd C:\Users\Victus\Desktop\car-alert\skills\mercadolivre-search
node alert-job.js
```

Você deve ver:
- Log da busca no console
- Alertas enviados via WhatsApp para +554196619309
- Cache atualizado em `workspace/memory/cars/cache/sent-alerts.json`

### 4. Verificar Alertas

Confira seu WhatsApp (+554196619309) para ver os alertas de Porsche 911.

## 📊 Monitoramento

### Ver Log da Última Execução

```powershell
# Se configurou Task Scheduler
Get-ScheduledTaskInfo -TaskName "CarAlert-Morning"
```

### Ver Cache de Alertas Enviados

```powershell
cat C:\Users\Victus\Desktop\car-alert\workspace\memory\cars\cache\sent-alerts.json | ConvertFrom-Json
```

### Limpar Cache (para reenviar alertas)

```powershell
rm C:\Users\Victus\Desktop\car-alert\workspace\memory\cars\cache\sent-alerts.json
```

## 🔧 Próximos Passos

### Fase 1: MVP Funcional ✅
- [x] Estrutura do projeto
- [x] Agente car-alert configurado
- [x] Scraper Mercado Livre
- [x] Sistema de cache
- [x] Job de alertas
- [x] Cliente de exemplo

### Fase 2: Integração Stripe
- [ ] Criar produtos no Stripe
- [ ] Configurar webhooks
- [ ] Implementar fluxo de pagamento
- [ ] Gerenciar status de assinatura

### Fase 3: Expansão
- [ ] Adicionar OLX scraper
- [ ] Adicionar WebMotors scraper
- [ ] Implementar análise FIPE (Premium)
- [ ] Dashboard de administração

### Fase 4: Marketing & Lançamento
- [ ] Landing page
- [ ] Posts no Instagram @iwannabuybrasil
- [ ] Campanha de beta testers
- [ ] Onboarding flow refinado

## 🐛 Troubleshooting

### Alertas não estão sendo enviados

1. Verifique se o cliente está ativo (status: 'trial' ou 'active'):
```powershell
cat workspace\memory\clients\+554196619309.md
```

2. Verifique se o gateway OpenClaw está rodando:
```powershell
openclaw health
```

3. Execute o job manualmente e veja os erros:
```powershell
cd skills\mercadolivre-search
node alert-job.js
```

### Scraper não encontra carros

1. Teste a busca diretamente no navegador:
```
https://carros.mercadolivre.com.br/porsche-911
```

2. Verifique se os filtros não estão muito restritivos
3. Ajuste os critérios no arquivo do cliente

### Rate limiting do Mercado Livre

O scraper já tem delays entre requisições (2s), mas se você ver bloqueios:
- Aumente o delay em `index.js` (linha com `setTimeout`)
- Reduza a frequência dos jobs (ex: 1x por dia)
- Considere usar proxy rotativo

## 📝 Logs Recomendados

Adicione logging ao alert-job.js para melhor debugging:

```javascript
const logFile = path.join(__dirname, '..', '..', 'logs', `alert-${Date.now()}.log`);
```

Implemente arquivo de log que guarda:
- Data/hora execução
- Clientes processados
- Alertas enviados
- Erros encontrados
