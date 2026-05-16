import nodemailer from 'nodemailer'

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'ssl0.ovh.net',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  const transporter = getTransporter()
  await transporter.sendMail({
    from: `Surevia <${process.env.SMTP_USER || 'contact@surevia.fr'}>`,
    to,
    subject,
    html,
  })
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://surevia.fr'

const planLabels: Record<string, string> = {
  solo: 'Solo (4,99 €/mois)',
  famille: 'Famille (9,99 €/mois)',
  famille_plus: 'Famille+ (14,99 €/mois)',
}

// ============================================================
// Templates HTML
// ============================================================

function baseLayout(content: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Surevia</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:#1e293b;border-radius:16px 16px 0 0;padding:24px 32px;">
            <table cellpadding="0" cellspacing="0"><tr>
              <td style="background:#3b82f6;border-radius:8px;width:36px;height:36px;text-align:center;vertical-align:middle;">
                <span style="color:#fff;font-size:18px;font-weight:700;">S</span>
              </td>
              <td style="padding-left:10px;color:#fff;font-size:20px;font-weight:700;">Surevia</td>
            </tr></table>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="background:#ffffff;padding:32px;border-radius:0 0 16px 16px;">
            ${content}
            <!-- Footer -->
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:32px 0 24px;" />
            <p style="margin:0;color:#94a3b8;font-size:12px;text-align:center;">
              © 2025 Surevia — Données traitées en Europe · RGPD conforme<br/>
              <a href="${APP_URL}/dashboard" style="color:#3b82f6;text-decoration:none;">Accéder à mon compte</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

// ============================================================
// Email 1 : Alerte famille (proche a reçu un contenu suspect)
// ============================================================
export async function sendFamilyAlertEmail({
  to,
  ownerName,
  memberName,
  verdict,
  score,
  titre,
  résumé,
  conseil,
}: {
  to: string
  ownerName: string | null
  memberName: string
  verdict: 'ARNAQUE' | 'SUSPECT' | 'LÉGITIME'
  score: number
  titre: string
  résumé: string
  conseil: string
}): Promise<void> {
  const isArnaque = verdict === 'ARNAQUE'
  const alertColor = isArnaque ? '#dc2626' : '#d97706'
  const alertBg = isArnaque ? '#fef2f2' : '#fffbeb'
  const alertBorder = isArnaque ? '#fca5a5' : '#fcd34d'
  const verdictLabel = isArnaque ? '🚨 ARNAQUE DÉTECTÉE' : '⚠️ Contenu suspect'
  const subject = isArnaque
    ? `🚨 URGENT : arnaque détectée pour ${memberName}`
    : `⚠️ Contenu suspect analysé pour ${memberName}`

  const safeOwnerName  = escapeHtml(ownerName || 'cher utilisateur')
  const safeMemberName = escapeHtml(memberName)
  const safeTitre      = escapeHtml(titre)
  const safeResume     = escapeHtml(résumé)
  const safeConseil    = escapeHtml(conseil)

  const content = `
    <div style="background:${alertBg};border:2px solid ${alertBorder};border-radius:12px;padding:20px 24px;margin-bottom:24px;">
      <p style="margin:0 0 4px;font-size:18px;font-weight:700;color:${alertColor};">${verdictLabel}</p>
      <p style="margin:0;color:${alertColor};font-size:14px;">Score de risque : <strong>${score}/100</strong></p>
    </div>

    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 16px;">
      Bonjour ${safeOwnerName},
    </p>
    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 24px;">
      Surevia a détecté un contenu potentiellement dangereux analysé pour votre proche <strong>${safeMemberName}</strong>.
    </p>

    <table cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;">
      <tr><td>
        <p style="margin:0 0 8px;color:#64748b;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;">Analyse</p>
        <p style="margin:0 0 12px;color:#0f172a;font-size:16px;font-weight:700;">${safeTitre}</p>
        <p style="margin:0;color:#475569;font-size:14px;line-height:1.6;">${safeResume}</p>
      </td></tr>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px 20px;margin-bottom:28px;">
      <tr>
        <td width="24" valign="top" style="padding-top:2px;">
          <span style="color:#3b82f6;font-size:16px;">💡</span>
        </td>
        <td style="padding-left:10px;">
          <p style="margin:0;color:#1e40af;font-size:14px;line-height:1.6;"><strong>Conseil :</strong> ${safeConseil}</p>
        </td>
      </tr>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%"><tr><td align="center">
      <a href="${APP_URL}/dashboard" style="display:inline-block;background:#3b82f6;color:#fff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;">
        Voir le détail sur Surevia →
      </a>
    </td></tr></table>
  `

  await sendEmail({ to, subject, html: baseLayout(content) })
}

// ============================================================
// Email 2 : Confirmation de paiement
// ============================================================
export async function sendPaymentConfirmationEmail({
  to,
  name,
  plan,
}: {
  to: string
  name: string | null
  plan: string
}): Promise<void> {
  const planLabel  = escapeHtml(planLabels[plan] || plan)
  const safeName   = escapeHtml(name || 'cher utilisateur')

  const content = `
    <div style="text-align:center;margin-bottom:28px;">
      <div style="display:inline-block;background:#f0fdf4;border:2px solid #86efac;border-radius:50%;width:64px;height:64px;line-height:64px;font-size:28px;margin-bottom:16px;">✅</div>
      <h1 style="margin:0 0 8px;color:#0f172a;font-size:24px;font-weight:700;">Paiement confirmé !</h1>
      <p style="margin:0;color:#64748b;font-size:15px;">Merci pour votre abonnement Surevia.</p>
    </div>

    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 24px;">
      Bonjour ${safeName},<br/>
      Votre paiement a bien été reçu et votre abonnement est actif.
    </p>

    <table cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:28px;">
      <tr>
        <td style="color:#64748b;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;padding-bottom:8px;">Plan actif</td>
      </tr>
      <tr>
        <td style="color:#0f172a;font-size:18px;font-weight:700;">${planLabel}</td>
      </tr>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%"><tr><td align="center">
      <a href="${APP_URL}/dashboard" style="display:inline-block;background:#3b82f6;color:#fff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;">
        Accéder à mon tableau de bord →
      </a>
    </td></tr></table>
  `

  await sendEmail({ to, subject: '✅ Paiement confirmé — Bienvenue sur Surevia', html: baseLayout(content) })
}

// ============================================================
// Email 3 : Invitation famille — définir son mot de passe
// ============================================================
export async function sendInviteEmail({
  to,
  ownerName,
  memberName,
  setPasswordUrl,
}: {
  to: string
  ownerName: string
  memberName: string
  setPasswordUrl: string
}): Promise<void> {
  const safeOwner  = escapeHtml(ownerName)
  const safeMember = escapeHtml(memberName)

  const content = `
    <div style="text-align:center;margin-bottom:28px;">
      <div style="display:inline-block;background:#eff6ff;border:2px solid #bfdbfe;border-radius:50%;width:64px;height:64px;line-height:64px;font-size:28px;margin-bottom:16px;">🛡️</div>
      <h1 style="margin:0 0 8px;color:#0f172a;font-size:24px;font-weight:700;">Bienvenue sur Surevia, ${safeMember} !</h1>
      <p style="margin:0;color:#64748b;font-size:15px;"><strong>${safeOwner}</strong> vous a inscrit pour vous protéger ensemble des arnaques.</p>
    </div>

    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 24px;">
      Votre compte a été créé automatiquement. Il ne vous reste qu'une étape : choisir votre mot de passe pour accéder à votre espace Surevia.
    </p>

    <table cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;">
      <tr><td>
        <p style="margin:0 0 12px;color:#0f172a;font-size:15px;font-weight:600;">Ce que vous obtenez gratuitement :</p>
        <ul style="margin:0;padding-left:20px;color:#475569;font-size:14px;line-height:2;">
          <li>Analysez vos messages suspects en 3 secondes</li>
          <li>${safeOwner} est alerté si une arnaque vous cible</li>
          <li>Compte couvert par l'abonnement de ${safeOwner}</li>
        </ul>
      </td></tr>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%"><tr><td align="center">
      <a href="${setPasswordUrl}" style="display:inline-block;background:#3b82f6;color:#fff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;">
        Définir mon mot de passe →
      </a>
    </td></tr></table>

    <p style="text-align:center;color:#94a3b8;font-size:12px;margin-top:20px;">
      Ce lien est valable 24 heures. Si vous n'êtes pas concerné, ignorez cet email.
    </p>
  `

  await sendEmail({ to, subject: `${ownerName} vous a inscrit sur Surevia — définissez votre mot de passe`, html: baseLayout(content) })
}

// ============================================================
// Email 4 : Bienvenue (après inscription)
// ============================================================
export async function sendWelcomeEmail({
  to,
  name,
}: {
  to: string
  name: string | null
}): Promise<void> {
  const safeName = escapeHtml(name || 'cher utilisateur')

  const content = `
    <div style="text-align:center;margin-bottom:28px;">
      <div style="display:inline-block;background:#eff6ff;border:2px solid #bfdbfe;border-radius:50%;width:64px;height:64px;line-height:64px;font-size:28px;margin-bottom:16px;">🛡️</div>
      <h1 style="margin:0 0 8px;color:#0f172a;font-size:24px;font-weight:700;">Bienvenue sur Surevia !</h1>
      <p style="margin:0;color:#64748b;font-size:15px;">Votre protection anti-arnaque est activée.</p>
    </div>

    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 16px;">
      Bonjour ${safeName},
    </p>
    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 24px;">
      Votre compte Surevia a bien été créé. Vérifiez votre boîte mail pour confirmer votre adresse email et accéder à votre tableau de bord.
    </p>

    <table cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-radius:12px;padding:20px;margin-bottom:24px;">
      <tr><td>
        <p style="margin:0 0 12px;color:#0f172a;font-size:15px;font-weight:600;">Ce que vous pouvez faire avec Surevia :</p>
        <ul style="margin:0;padding-left:20px;color:#475569;font-size:14px;line-height:2;">
          <li>Analyser un SMS, email ou lien suspect en 3 secondes</li>
          <li>Obtenir un verdict clair : arnaque, suspect ou légitime</li>
          <li>Protéger vos proches et recevoir des alertes en temps réel</li>
          <li>Discuter avec notre assistant IA si vous avez un doute</li>
        </ul>
      </td></tr>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%"><tr><td align="center">
      <a href="${APP_URL}/login" style="display:inline-block;background:#3b82f6;color:#fff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;">
        Accéder à mon compte →
      </a>
    </td></tr></table>

    <p style="text-align:center;color:#94a3b8;font-size:12px;margin-top:20px;">
      Si vous n'êtes pas à l'origine de cette inscription, ignorez cet email.
    </p>
  `

  await sendEmail({ to, subject: 'Bienvenue sur Surevia — votre protection anti-arnaque est prête', html: baseLayout(content) })
}

// ============================================================
// Email 5 : Invitation acceptée (notification à l'owner)
// ============================================================
export async function sendInviteAcceptedEmail({
  to,
  ownerName,
  memberName,
  memberEmail,
}: {
  to: string
  ownerName: string | null
  memberName: string
  memberEmail: string
}): Promise<void> {
  const safeOwner  = escapeHtml(ownerName || 'cher utilisateur')
  const safeMember = escapeHtml(memberName)
  const safeMemberEmail = escapeHtml(memberEmail)

  const content = `
    <div style="text-align:center;margin-bottom:28px;">
      <div style="display:inline-block;background:#f0fdf4;border:2px solid #86efac;border-radius:50%;width:64px;height:64px;line-height:64px;font-size:28px;margin-bottom:16px;">✅</div>
      <h1 style="margin:0 0 8px;color:#0f172a;font-size:24px;font-weight:700;">Un proche a rejoint votre famille !</h1>
    </div>

    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 16px;">
      Bonjour ${safeOwner},
    </p>
    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 24px;">
      Votre proche <strong>${safeMember}</strong> (${safeMemberEmail}) vient d'accepter votre invitation et a rejoint votre famille Surevia.
    </p>

    <table cellpadding="0" cellspacing="0" width="100%" style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:16px 20px;margin-bottom:28px;">
      <tr>
        <td width="24" valign="top" style="padding-top:2px;">
          <span style="color:#16a34a;font-size:16px;">🔔</span>
        </td>
        <td style="padding-left:10px;">
          <p style="margin:0;color:#15803d;font-size:14px;line-height:1.6;">
            Vous recevrez désormais une alerte automatique si une arnaque est détectée sur le compte de <strong>${safeMember}</strong>.
          </p>
        </td>
      </tr>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%"><tr><td align="center">
      <a href="${APP_URL}/dashboard" style="display:inline-block;background:#3b82f6;color:#fff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;">
        Voir ma famille sur Surevia →
      </a>
    </td></tr></table>
  `

  await sendEmail({ to, subject: `${memberName} a rejoint votre famille Surevia`, html: baseLayout(content) })
}

// ============================================================
// Email 6 : Paiement échoué
// ============================================================
export async function sendPaymentFailedEmail({
  to,
  name,
}: {
  to: string
  name: string | null
}): Promise<void> {
  const safeFailedName = escapeHtml(name || 'cher utilisateur')

  const content = `
    <div style="background:#fef2f2;border:2px solid #fca5a5;border-radius:12px;padding:20px 24px;margin-bottom:24px;">
      <p style="margin:0 0 4px;font-size:18px;font-weight:700;color:#dc2626;">⚠️ Problème de paiement</p>
      <p style="margin:0;color:#dc2626;font-size:14px;">Votre dernier paiement n'a pas pu être traité.</p>
    </div>

    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 16px;">
      Bonjour ${safeFailedName},
    </p>
    <p style="color:#334155;font-size:16px;line-height:1.6;margin:0 0 24px;">
      Nous n'avons pas pu prélever votre abonnement Surevia. Pour continuer à bénéficier de la protection de vos proches, veuillez mettre à jour vos informations de paiement.
    </p>

    <table cellpadding="0" cellspacing="0" width="100%" style="background:#f8fafc;border-radius:12px;padding:16px 20px;margin-bottom:28px;">
      <tr><td>
        <p style="margin:0 0 8px;color:#475569;font-size:14px;">Que se passe-t-il si je ne mets pas à jour ?</p>
        <ul style="margin:0;padding-left:20px;color:#475569;font-size:14px;line-height:1.8;">
          <li>Votre accès restera actif pendant quelques jours</li>
          <li>Sans mise à jour, votre abonnement sera suspendu</li>
          <li>Vos proches ne seront plus protégés</li>
        </ul>
      </td></tr>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%"><tr><td align="center">
      <a href="${APP_URL}/dashboard" style="display:inline-block;background:#dc2626;color:#fff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;">
        Mettre à jour mon paiement →
      </a>
    </td></tr></table>
  `

  await sendEmail({ to, subject: '⚠️ Problème de paiement — Action requise', html: baseLayout(content) })
}
