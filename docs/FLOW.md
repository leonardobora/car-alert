# Car Alert Service - Fluxo Operacional Completo

## ✅ Fluxo End-to-End

### 1) Entrada do lead
- Origem: Instagram @iwannabuybrasil, DM, indicação, site
- CTA: "Quero alertas de esportivos no meu perfil"

### 2) Pré-cadastro (triagem rápida)
- Nome
- WhatsApp
- Cidade/UF
- Orçamento
- Tipo de carro desejado

### 3) Apresentação de planos
- **Basic R – R$29/mês**
  - 1 modelo
  - 2 alertas/dia
  - até 100km raio

- **Pro R – R$49/mês**
  - até 3 modelos
  - 4 alertas/dia
  - até 300km raio
  - histórico 30 dias

- **Premium R – R$99/mês**
  - ilimitado
  - alertas em tempo real
  - raio nacional
  - histórico 90 dias
  - análise FIPE

- **Trial: 7 dias sem cartão**

### 4) Cadastro completo (preferências)
- Marcas/modelos
- Ano mín/máx
- Faixa de preço
- KM máx
- Câmbio
- Local + raio
- Restrições (ex.: "sem leilão", "sem blindado")

### 5) Confirmação + onboarding
- Resumo do perfil
- Validação do plano
- Alerta simulado (teste)

### 6) Trial (7 dias)
- D1: checar ajustes
- D6: aviso de conversão

### 7) Conversão
- Ativação do plano escolhido (mensal)

### 8) Motor de alertas
- **Fontes iniciais:** Mercado Livre, OLX, WebMotors
- **Fontes futuras:** Facebook, Instagram

### 9) Envio de alertas
- Formato padrão (ver abaixo)
- Se match perfeito → **ALERTA PRIORITÁRIO**

### 10) Suporte contínuo
- Ajuste de filtros
- Pausa
- Upgrade/downgrade

---

## 📩 Mensagens do Bot

### 1) Boas-vindas + pré-cadastro
```
Oi! Sou o Car Alert Bot. Vou te ajudar a achar o esportivo certo.
Me diz rapidinho: seu nome, sua cidade e qual carro você procura?
```

### 2) Apresentação dos planos
```
Perfeito. Temos 3 planos:
• Basic R (R$29/mês): 1 modelo, 2 alertas/dia, até 100km
• Pro R (R$49/mês): até 3 modelos, 4 alertas/dia, até 300km, histórico 30 dias
• Premium R (R$99/mês): ilimitado, tempo real, raio nacional, histórico 90 dias + análise FIPE

Todos têm 7 dias de trial sem cartão.
Qual você prefere?
```

### 3) Cadastro completo (preferências)
```
Show. Agora me passa seus filtros:
• Marcas/modelos
• Ano mín/máx
• Preço mín/máx
• KM máx
• Câmbio
• Local + raio
• Algo que você não quer (ex.: blindado, leilão)?
```

### 4) Confirmação de perfil
```
Resumo do seu perfil:
• Modelos: {…}
• Ano: {…}
• Preço: {…}
• KM: {…}
• Raio: {…}
• Restrições: {…}

Se quiser ajustar algo, fala agora.
```

### 5) Início do trial
```
Pronto! Seu trial de 7 dias começou ✅
Vou te mandar alertas pelo WhatsApp assim que aparecer algo no seu perfil.
```

### 6) D1 (ajustes)
```
Tudo certo com os alertas até agora? Quer ajustar algum filtro?
```

### 7) D6 (conversão)
```
Seu trial termina amanhã. Quer seguir com o plano {plano}?
Se quiser, já ativo pra não perder nenhum alerta.
```

---

## 🚨 Formato de Alertas (WhatsApp)

**Padrão:**
```
[MARCA MODELO ANO] | Preço | KM | Local | Link
```

**Match perfeito (prioritário):**
```
🔥 ALERTA PRIORITÁRIO
[MARCA MODELO ANO] | Preço | KM | Local | Link
```

---

## 📊 Estrutura de Dados

### Cliente
```json
{
  "phone": "+554196619309",
  "name": "Leonardo",
  "city": "Curitiba",
  "state": "PR",
  "plan": "pro",
  "trial_start": "2025-01-15",
  "trial_end": "2025-01-22",
  "status": "trial",
  "preferences": {
    "brands": ["Porsche", "Audi"],
    "models": ["911", "RS"],
    "year_min": 2018,
    "year_max": 2024,
    "price_min": 300000,
    "price_max": 800000,
    "km_max": 50000,
    "transmission": "automatic",
    "location": "Curitiba-PR",
    "radius_km": 300,
    "exclusions": ["blindado", "leilão"]
  }
}
```

### Alerta
```json
{
  "id": "ml-123456",
  "source": "mercadolivre",
  "brand": "Porsche",
  "model": "911 Carrera S",
  "year": 2020,
  "price": 650000,
  "km": 12000,
  "location": "São Paulo-SP",
  "url": "https://mercadolivre.com.br/...",
  "priority": true,
  "sent_to": ["+554196619309"],
  "sent_at": "2025-01-15T10:30:00Z"
}
```
