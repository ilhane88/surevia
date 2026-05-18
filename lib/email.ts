import nodemailer from 'nodemailer'

function getTransporter() {
  const port = Number(process.env.SMTP_PORT) || 587
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'pro2.mail.ovh.net',
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: { rejectUnauthorized: true },
  })
}

async function sendEmail({ to, subject, preheader, html }: { to: string; subject: string; preheader?: string; html: string }) {
  const transporter = getTransporter()
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'Surevia <noreply@surevia.fr>',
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
// Layout de base — style grand compte
// ============================================================

function baseLayout(content: string, preheader = ''): string {
  return `<!DOCTYPE html>
<html lang="fr" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no" />
  <title>Surevia</title>
  <!--[if mso]>
  <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
  <![endif]-->
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background-color: #f0f4f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; }
    a { color: #3b82f6; text-decoration: none; }
    img { border: 0; display: block; }
    @media only screen and (max-width: 620px) {
      .wrapper { width: 100% !important; padding: 16px !important; }
      .card { border-radius: 12px !important; padding: 24px 20px !important; }
      .btn { width: 100% !important; display: block !important; text-align: center !important; }
      .hide-mobile { display: none !important; }
    }
  </style>
</head>
<body>
  <!-- Preheader invisible -->
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;font-size:1px;color:#f0f4f8;">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>` : ''}

  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f0f4f8;margin:0;padding:0;">
    <tr>
      <td align="center" style="padding:32px 16px 48px;">

        <!-- Container -->
        <table class="wrapper" width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;">

          <!-- Logo header -->
          <tr>
            <td style="padding-bottom:24px;" align="center">
              <table cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td style="background:#1e293b;border-radius:12px;padding:14px 24px;">
                    <table cellpadding="0" cellspacing="0" role="presentation">
                      <tr>
                        <td style="background:#3b82f6;border-radius:8px;width:32px;height:32px;text-align:center;vertical-align:middle;">
                          <span style="color:#ffffff;font-size:17px;font-weight:800;line-height:32px;display:block;">S</span>
                        </td>
                        <td style="padding-left:10px;color:#ffffff;font-size:18px;font-weight:700;letter-spacing:-0.3px;vertical-align:middle;">Surevia</td>
                        <td style="padding-left:10px;vertical-align:middle;" class="hide-mobile">
                          <span style="background:#1d4ed8;color:#bfdbfe;font-size:10px;font-weight:600;padding:3px 8px;border-radius:20px;letter-spacing:0.5px;text-transform:uppercase;">Protection anti-arnaque</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Card principale -->
          <tr>
            <td class="card" style="background:#ffffff;border-radius:16px;padding:40px;box-shadow:0 1px 3px rgba(0,0,0,0.08),0 8px 24px rgba(0,0,0,0.06);">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top:32px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">

                <!-- Liens footer -->
                <tr>
                  <td align="center" style="padding-bottom:16px;">
                    <a href="${APP_URL}" style="color:#64748b;font-size:13px;text-decoration:none;margin:0 12px;">Site web</a>
                    <span style="color:#cbd5e1;font-size:13px;">·</span>
                    <a href="${APP_URL}/dashboard" style="color:#64748b;font-size:13px;text-decoration:none;margin:0 12px;">Mon compte</a>
                    <span style="color:#cbd5e1;font-size:13px;">·</span>
                    <a href="${APP_URL}/confidentialite" style="color:#64748b;font-size:13px;text-decoration:none;margin:0 12px;">Confidentialité</a>
                    <span style="color:#cbd5e1;font-size:13px;">·</span>
                    <a href="${APP_URL}/cgu" style="color:#64748b;font-size:13px;text-decoration:none;margin:0 12px;">CGU</a>
                  </td>
                </tr>

                <!-- Séparateur -->
                <tr>
                  <td align="center" style="padding-bottom:16px;">
                    <table width="40" cellpadding="0" cellspacing="0" role="presentation">
                      <tr><td style="border-top:1px solid #e2e8f0;font-size:0;">&nbsp;</td></tr>
                    </table>
                  </td>
                </tr>

                <!-- Infos légales -->
                <tr>
                  <td align="center" style="color:#94a3b8;font-size:12px;line-height:1.8;">
                    <strong style="color:#64748b;">Surevia</strong> — Protection intelligente contre les arnaques<br/>
                    Données hébergées en Europe &nbsp;·&nbsp; Conforme RGPD<br/>
                    <span style="color:#cbd5e1;">© ${new Date().getFullYear()} Surevia. Tous droits réservés.</span>
                  </td>
                </tr>

                <!-- Anti-spam notice -->
                <tr>
                  <td align="center" style="padding-top:16px;color:#cbd5e1;font-size:11px;line-height:1.6;">
                    Vous recevez cet email car vous avez un compte Surevia.<br/>
                    <a href="${APP_URL}/dashboard" style="color:#94a3b8;text-decoration:underline;">Gérer mes préférences email</a>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

// ============================================================
// Composants réutilisables
// ============================================================

function btnPrimary(href: string, label: string, color = '#3b82f6'): string {
  const safeHref = escapeHtml(href)
  return `
  <table cellpadding="0" cellspacing="0" role="presentation" width="100%" style="margin:28px 0 4px;">
    <tr>
      <td align="center">
        <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${safeHref}" style="height:52px;v-text-anchor:middle;width:240px;" arcsize="19%" stroke="f" fillcolor="${color}"><w:anchorlock/><center style="color:#ffffff;font-family:sans-serif;font-size:15px;font-weight:700;">${label}</center></v:roundrect><![endif]-->
        <!--[if !mso]><!-->
        <a class="btn" href="${safeHref}" style="display:inline-block;background:${color};color:#ffffff;font-size:15px;font-weight:700;padding:15px 36px;border-radius:10px;text-decoration:none;letter-spacing:-0.1px;">${label}</a>
        <!--<![endif]-->
      </td>
    </tr>
  </table>
  <table cellpadding="0" cellspacing="0" role="presentation" width="100%">
    <tr>
      <td align="center" style="padding-top:12px;color:#94a3b8;font-size:12px;">
        Ou copiez ce lien dans votre navigateur :<br/>
        <a href="${safeHref}" style="color:#3b82f6;font-size:11px;word-break:break-all;">${safeHref}</a>
      </td>
    </tr>
  </table>`
}

function divider(): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:28px 0;">
    <tr><td style="border-top:1px solid #f1f5f9;font-size:0;">&nbsp;</td></tr>
  </table>`
}

function infoBox(icon: string, content: string, bg = '#f8fafc', border = '#e2e8f0'): string {
  return `
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${bg};border:1px solid ${border};border-radius:12px;margin-bottom:24px;">
    <tr>
      <td style="padding:20px 24px;">
        <table cellpadding="0" cellspacing="0" role="presentation">
          <tr>
            <td style="font-size:22px;vertical-align:top;padding-top:2px;">${icon}</td>
            <td style="padding-left:14px;color:#334155;font-size:14px;line-height:1.7;">${content}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>`
}

// ============================================================
// Email 1 : Alerte famille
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
  const alertColor  = isArnaque ? '#dc2626' : '#d97706'
  const alertBg     = isArnaque ? '#fef2f2' : '#fffbeb'
  const alertBorder = isArnaque ? '#fca5a5' : '#fcd34d'
  const verdictIcon = isArnaque ? '🚨' : '⚠️'
  const verdictLabel = isArnaque ? 'ARNAQUE DÉTECTÉE' : 'Contenu suspect'
  const subject = isArnaque
    ? `🚨 URGENT — arnaque détectée pour ${memberName}`
    : `⚠️ Contenu suspect analysé pour ${memberName}`
  const preheader = isArnaque
    ? `Surevia a détecté une arnaque ciblant ${memberName}. Agissez maintenant.`
    : `Un contenu suspect a été analysé pour ${memberName}. Score de risque : ${score}/100.`

  const safeOwner  = escapeHtml(ownerName || 'cher utilisateur')
  const safeMember = escapeHtml(memberName)
  const safeTitre  = escapeHtml(titre)
  const safeResume = escapeHtml(résumé)
  const safeConseil = escapeHtml(conseil)

  const scoreBar = Array.from({ length: 10 }, (_, i) =>
    `<td style="width:10%;padding-right:3px;"><div style="height:8px;border-radius:4px;background:${i < Math.round(score / 10) ? alertColor : '#e2e8f0'};"></div></td>`
  ).join('')

  const content = `
    <!-- Bandeau alerte -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${alertBg};border:2px solid ${alertBorder};border-radius:12px;margin-bottom:28px;">
      <tr>
        <td style="padding:20px 24px;">
          <table cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td style="font-size:28px;vertical-align:middle;padding-right:14px;">${verdictIcon}</td>
              <td>
                <p style="margin:0 0 2px;font-size:11px;font-weight:700;color:${alertColor};letter-spacing:1px;text-transform:uppercase;">Alerte Surevia</p>
                <p style="margin:0;font-size:20px;font-weight:800;color:${alertColor};letter-spacing:-0.3px;">${verdictLabel}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Salutation -->
    <p style="margin:0 0 6px;font-size:22px;font-weight:700;color:#0f172a;letter-spacing:-0.3px;">Bonjour ${safeOwner},</p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.7;">
      Surevia a détecté un contenu potentiellement dangereux analysé pour votre proche <strong style="color:#0f172a;">${safeMember}</strong>. Voici le détail de l'analyse.
    </p>

    <!-- Score de risque -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f8fafc;border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:20px 24px;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td>
                <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#94a3b8;letter-spacing:1px;text-transform:uppercase;">Score de risque</p>
                <p style="margin:0 0 12px;font-size:28px;font-weight:800;color:${alertColor};">${score}<span style="font-size:16px;font-weight:500;color:#94a3b8;">/100</span></p>
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                  <tr>${scoreBar}</tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Analyse -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f8fafc;border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:20px 24px;">
          <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#94a3b8;letter-spacing:1px;text-transform:uppercase;">Résultat de l'analyse</p>
          <p style="margin:0 0 10px;font-size:16px;font-weight:700;color:#0f172a;">${safeTitre}</p>
          <p style="margin:0;font-size:14px;color:#475569;line-height:1.7;">${safeResume}</p>
        </td>
      </tr>
    </table>

    <!-- Conseil -->
    ${infoBox('💡', `<strong style="color:#1e40af;">Conseil :</strong> ${safeConseil}`, '#eff6ff', '#bfdbfe')}

    ${btnPrimary(`${APP_URL}/dashboard`, 'Voir le détail sur Surevia →', alertColor)}
  `

  await sendEmail({ to, subject, preheader, html: baseLayout(content, preheader) })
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
  const planLabel = escapeHtml(planLabels[plan] || plan)
  const safeName  = escapeHtml(name || 'cher utilisateur')
  const preheader = `Votre abonnement ${planLabels[plan] || plan} est actif. Merci pour votre confiance.`

  const content = `
    <!-- En-tête succès -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
      <tr>
        <td align="center">
          <div style="display:inline-block;background:#f0fdf4;border:2px solid #86efac;border-radius:50%;width:72px;height:72px;line-height:72px;font-size:32px;text-align:center;margin-bottom:20px;">✅</div>
          <h1 style="margin:0 0 8px;font-size:26px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">Paiement confirmé !</h1>
          <p style="margin:0;font-size:15px;color:#64748b;">Merci pour votre confiance, ${safeName}.</p>
        </td>
      </tr>
    </table>

    ${divider()}

    <!-- Détail abonnement -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f8fafc;border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:24px;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td style="padding-bottom:16px;border-bottom:1px solid #e2e8f0;">
                <p style="margin:0 0 2px;font-size:11px;font-weight:700;color:#94a3b8;letter-spacing:1px;text-transform:uppercase;">Plan souscrit</p>
                <p style="margin:0;font-size:18px;font-weight:700;color:#0f172a;">${planLabel}</p>
              </td>
            </tr>
            <tr>
              <td style="padding-top:16px;">
                <p style="margin:0 0 2px;font-size:11px;font-weight:700;color:#94a3b8;letter-spacing:1px;text-transform:uppercase;">Statut</p>
                <p style="margin:0;font-size:15px;font-weight:600;color:#16a34a;">● Actif</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Ce que vous obtenez -->
    ${infoBox('🛡️', `
      <strong style="color:#0f172a;display:block;margin-bottom:8px;">Ce qui est inclus dans votre plan :</strong>
      <span style="display:block;line-height:2;color:#475569;">
        ✓ &nbsp;Analyses illimitées de contenus suspects<br/>
        ✓ &nbsp;Verdict IA en moins de 3 secondes<br/>
        ✓ &nbsp;Historique complet de vos analyses<br/>
        ✓ &nbsp;Alertes famille en temps réel<br/>
        ✓ &nbsp;Assistant IA disponible 24h/24
      </span>
    `)}

    ${btnPrimary(`${APP_URL}/dashboard`, 'Accéder à mon tableau de bord →')}
  `

  await sendEmail({ to, subject: '✅ Paiement confirmé — Bienvenue sur Surevia', preheader, html: baseLayout(content, preheader) })
}

// ============================================================
// Email 3 : Invitation famille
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
  const preheader  = `${ownerName} vous a inscrit sur Surevia pour vous protéger ensemble des arnaques.`

  const content = `
    <!-- En-tête -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
      <tr>
        <td align="center">
          <div style="display:inline-block;background:#eff6ff;border:2px solid #bfdbfe;border-radius:50%;width:72px;height:72px;line-height:72px;font-size:32px;text-align:center;margin-bottom:20px;">🛡️</div>
          <h1 style="margin:0 0 8px;font-size:26px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">Bienvenue sur Surevia !</h1>
          <p style="margin:0;font-size:15px;color:#64748b;line-height:1.6;"><strong style="color:#0f172a;">${safeOwner}</strong> vous a inscrit pour vous protéger<br/>ensemble des arnaques en ligne.</p>
        </td>
      </tr>
    </table>

    ${divider()}

    <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">
      Bonjour <strong style="color:#0f172a;">${safeMember}</strong>,<br/><br/>
      Votre compte Surevia a été créé automatiquement par <strong>${safeOwner}</strong>. Il ne vous reste qu'une étape : choisir votre mot de passe pour accéder à votre espace.
    </p>

    <!-- Ce que vous obtenez -->
    ${infoBox('🎁', `
      <strong style="color:#0f172a;display:block;margin-bottom:8px;">Votre compte est couvert par ${safeOwner} :</strong>
      <span style="display:block;line-height:2;color:#475569;">
        ✓ &nbsp;Analysez vos messages suspects en 3 secondes<br/>
        ✓ &nbsp;${safeOwner} est alerté si une arnaque vous cible<br/>
        ✓ &nbsp;Accès complet inclus dans son abonnement<br/>
        ✓ &nbsp;Assistant IA disponible 24h/24
      </span>
    `)}

    ${btnPrimary(setPasswordUrl, 'Définir mon mot de passe →')}

    <p style="margin:24px 0 0;text-align:center;color:#94a3b8;font-size:12px;line-height:1.7;">
      Ce lien est valable <strong>24 heures</strong>.<br/>
      Si vous n'êtes pas concerné par cet email, vous pouvez l'ignorer.
    </p>
  `

  await sendEmail({ to, subject: `${ownerName} vous a inscrit sur Surevia — définissez votre mot de passe`, preheader, html: baseLayout(content, preheader) })
}

// ============================================================
// Email 4 : Bienvenue
// ============================================================
export async function sendWelcomeEmail({
  to,
  name,
}: {
  to: string
  name: string | null
}): Promise<void> {
  const safeName  = escapeHtml(name || 'cher utilisateur')
  const preheader = 'Votre compte Surevia est prêt. Commencez à analyser vos messages suspects dès maintenant.'

  const content = `
    <!-- En-tête -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
      <tr>
        <td align="center">
          <div style="display:inline-block;background:#eff6ff;border:2px solid #bfdbfe;border-radius:50%;width:72px;height:72px;line-height:72px;font-size:32px;text-align:center;margin-bottom:20px;">🛡️</div>
          <h1 style="margin:0 0 8px;font-size:26px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">Bienvenue sur Surevia !</h1>
          <p style="margin:0;font-size:15px;color:#64748b;">Votre protection anti-arnaque est activée.</p>
        </td>
      </tr>
    </table>

    ${divider()}

    <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">
      Bonjour <strong style="color:#0f172a;">${safeName}</strong>,<br/><br/>
      Votre compte Surevia a bien été créé. Confirmez votre adresse email pour activer toutes les fonctionnalités et accéder à votre tableau de bord.
    </p>

    <!-- Fonctionnalités -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:24px;">
      <tr>
        <td width="48%" style="background:#f8fafc;border-radius:12px;padding:18px 20px;vertical-align:top;">
          <p style="margin:0 0 6px;font-size:20px;">🔍</p>
          <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#0f172a;">Analyse en 3 secondes</p>
          <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">SMS, email, lien ou appel — obtenez un verdict immédiat.</p>
        </td>
        <td width="4%"></td>
        <td width="48%" style="background:#f8fafc;border-radius:12px;padding:18px 20px;vertical-align:top;">
          <p style="margin:0 0 6px;font-size:20px;">👨‍👩‍👧</p>
          <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#0f172a;">Protection famille</p>
          <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">Protégez vos proches et recevez des alertes en temps réel.</p>
        </td>
      </tr>
      <tr><td colspan="3" style="padding-top:12px;"></td></tr>
      <tr>
        <td width="48%" style="background:#f8fafc;border-radius:12px;padding:18px 20px;vertical-align:top;">
          <p style="margin:0 0 6px;font-size:20px;">🤖</p>
          <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#0f172a;">Assistant IA</p>
          <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">Posez vos questions à notre IA anti-arnaque 24h/24.</p>
        </td>
        <td width="4%"></td>
        <td width="48%" style="background:#f8fafc;border-radius:12px;padding:18px 20px;vertical-align:top;">
          <p style="margin:0 0 6px;font-size:20px;">📊</p>
          <p style="margin:0 0 4px;font-size:13px;font-weight:700;color:#0f172a;">Historique complet</p>
          <p style="margin:0;font-size:12px;color:#64748b;line-height:1.6;">Retrouvez toutes vos analyses classées et archivées.</p>
        </td>
      </tr>
    </table>

    ${btnPrimary(`${APP_URL}/login`, 'Accéder à mon compte →')}

    <p style="margin:24px 0 0;text-align:center;color:#94a3b8;font-size:12px;">
      Si vous n'êtes pas à l'origine de cette inscription, ignorez cet email.
    </p>
  `

  await sendEmail({ to, subject: 'Bienvenue sur Surevia — votre protection est prête 🛡️', preheader, html: baseLayout(content, preheader) })
}

// ============================================================
// Email 5 : Invitation acceptée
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
  const safeOwner       = escapeHtml(ownerName || 'cher utilisateur')
  const safeMember      = escapeHtml(memberName)
  const safeMemberEmail = escapeHtml(memberEmail)
  const preheader       = `${memberName} a rejoint votre famille Surevia. Vous recevrez désormais ses alertes.`

  const content = `
    <!-- En-tête -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-bottom:28px;">
      <tr>
        <td align="center">
          <div style="display:inline-block;background:#f0fdf4;border:2px solid #86efac;border-radius:50%;width:72px;height:72px;line-height:72px;font-size:32px;text-align:center;margin-bottom:20px;">✅</div>
          <h1 style="margin:0 0 8px;font-size:26px;font-weight:800;color:#0f172a;letter-spacing:-0.5px;">Un proche vous a rejoint !</h1>
          <p style="margin:0;font-size:15px;color:#64748b;">Votre famille Surevia s'agrandit.</p>
        </td>
      </tr>
    </table>

    ${divider()}

    <p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">
      Bonjour <strong style="color:#0f172a;">${safeOwner}</strong>,<br/><br/>
      Bonne nouvelle ! Votre proche <strong style="color:#0f172a;">${safeMember}</strong> a accepté votre invitation et a créé son compte Surevia.
    </p>

    <!-- Carte proche -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f8fafc;border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:24px;">
          <table cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td style="background:#e2e8f0;border-radius:50%;width:48px;height:48px;text-align:center;vertical-align:middle;font-size:20px;">👤</td>
              <td style="padding-left:16px;">
                <p style="margin:0 0 2px;font-size:15px;font-weight:700;color:#0f172a;">${safeMember}</p>
                <p style="margin:0;font-size:13px;color:#64748b;">${safeMemberEmail}</p>
              </td>
              <td align="right">
                <span style="background:#dcfce7;color:#16a34a;font-size:11px;font-weight:700;padding:4px 10px;border-radius:20px;letter-spacing:0.3px;">● Actif</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    ${infoBox('🔔', `Vous recevrez désormais une <strong style="color:#0f172a;">alerte automatique</strong> dès qu'une arnaque est détectée sur le compte de <strong>${safeMember}</strong>.`, '#f0fdf4', '#86efac')}

    ${btnPrimary(`${APP_URL}/dashboard`, 'Voir ma famille sur Surevia →')}
  `

  await sendEmail({ to, subject: `${memberName} a rejoint votre famille Surevia 🎉`, preheader, html: baseLayout(content, preheader) })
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
  const safeName  = escapeHtml(name || 'cher utilisateur')
  const preheader = 'Action requise : votre paiement Surevia a échoué. Mettez à jour vos informations pour maintenir votre protection.'

  const content = `
    <!-- Bandeau erreur -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#fef2f2;border:2px solid #fca5a5;border-radius:12px;margin-bottom:28px;">
      <tr>
        <td style="padding:20px 24px;">
          <table cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td style="font-size:28px;padding-right:14px;vertical-align:middle;">⚠️</td>
              <td>
                <p style="margin:0 0 2px;font-size:11px;font-weight:700;color:#dc2626;letter-spacing:1px;text-transform:uppercase;">Action requise</p>
                <p style="margin:0;font-size:18px;font-weight:800;color:#dc2626;letter-spacing:-0.3px;">Problème de paiement</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 6px;font-size:22px;font-weight:700;color:#0f172a;letter-spacing:-0.3px;">Bonjour ${safeName},</p>
    <p style="margin:0 0 28px;font-size:15px;color:#475569;line-height:1.7;">
      Nous n'avons pas pu traiter votre dernier paiement Surevia. Pour maintenir la protection de vous et vos proches, merci de mettre à jour vos informations de paiement dès que possible.
    </p>

    <!-- Ce qui se passe -->
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f8fafc;border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 16px;font-size:13px;font-weight:700;color:#0f172a;">Que se passe-t-il si je n'agis pas ?</p>
          <table cellpadding="0" cellspacing="0" role="presentation" width="100%">
            <tr>
              <td style="padding-bottom:10px;">
                <table cellpadding="0" cellspacing="0" role="presentation">
                  <tr>
                    <td style="color:#f59e0b;font-size:14px;padding-right:10px;">⏱</td>
                    <td style="font-size:13px;color:#475569;">Votre accès reste actif pendant quelques jours</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding-bottom:10px;">
                <table cellpadding="0" cellspacing="0" role="presentation">
                  <tr>
                    <td style="color:#ef4444;font-size:14px;padding-right:10px;">⛔</td>
                    <td style="font-size:13px;color:#475569;">Sans mise à jour, votre abonnement sera suspendu</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td>
                <table cellpadding="0" cellspacing="0" role="presentation">
                  <tr>
                    <td style="color:#ef4444;font-size:14px;padding-right:10px;">👨‍👩‍👧</td>
                    <td style="font-size:13px;color:#475569;">Vos proches ne seront plus protégés</td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    ${btnPrimary(`${APP_URL}/dashboard`, 'Mettre à jour mon paiement →', '#dc2626')}

    <p style="margin:24px 0 0;text-align:center;color:#94a3b8;font-size:12px;line-height:1.7;">
      Une question ? Contactez-nous à <a href="mailto:contact@surevia.fr" style="color:#3b82f6;">contact@surevia.fr</a>
    </p>
  `

  await sendEmail({ to, subject: '⚠️ Paiement échoué — Action requise pour maintenir votre protection', preheader, html: baseLayout(content, preheader) })
}
