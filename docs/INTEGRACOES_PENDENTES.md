# Integrações pendentes de configuração

| Integração | Estado | O que falta |
|---|---|---|
| Contactos da empresa (telefone, WhatsApp, e-mail, horário, redes sociais) | Campos vazios | Preencher em Admin › Configurações. Nada foi inventado. |
| WhatsApp | Pronto (links wa.me com mensagens pré-preenchidas) | Configurar o número; botões ocultos até lá. |
| E-mail para a equipa | Notificações gravadas no painel; envio por e-mail **não** ligado | Definir `SMTP_*` e `TEAM_EMAIL` e ligar um cliente SMTP em `src/lib/notify.ts`. |
| Fotografias reais/licenciadas | Placeholders | Ver `IMAGE_CREDITS.md`. |
| PostgreSQL de produção | SQLite em desenvolvimento | Ver README › Publicação. |
| Armazenamento de ficheiros (S3/R2) | Disco local | Necessário em alojamento sem disco persistente. |
| Rate limiting distribuído | Em memória | Redis/Upstash se houver várias instâncias. |
| Mapas | OpenStreetMap (tiles públicos) | Para tráfego elevado, usar um fornecedor de tiles com chave (MapTiler, Mapbox). |
| Páginas legais | Modelos | Revisão jurídica. |
| Pagamentos / assinatura electrónica | Fora de âmbito | Apenas com integrações autorizadas e validadas. |
| Testemunhos | Secção oculta | Aprovar testemunhos reais em Admin › Testemunhos. |
