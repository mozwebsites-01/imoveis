import "server-only";
import { db } from "./db";
/**
 * Notificação interna à equipa. Regista sempre na base de dados (visível no painel).
 * Envio por e-mail: PENDENTE — configure SMTP_* e TEAM_EMAIL e ligue aqui um cliente SMTP (ex.: nodemailer).
 */
export async function notifyTeam(title: string, body: string) {
  await db.notification.create({ data: { title, body } });
  if (process.env.SMTP_HOST && process.env.TEAM_EMAIL) {
    console.info(`[notify] e-mail pendente de integração SMTP: ${title}`);
  }
}
