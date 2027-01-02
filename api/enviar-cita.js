export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { name, email, pack, time, message } = req.body;
  const BREVO_API_KEY = process.env.BREVO_API_KEY;
  const TU_CORREO = 'rodrigoherpeg26@gmail.com';

  const enviarEmail = (to, subject, htmlContent) => {
    return fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Móstoles Hoops Lab', email: TU_CORREO },
        to: [{ email: to }],
        subject: subject,
        htmlContent: htmlContent,
      }),
    });
  };

  try {
    const [resAdmin, resCliente] = await Promise.all([
      // 1. Correo para TI
      enviarEmail(
        TU_CORREO,
        `Nueva solicitud en Móstoles Hoops Lab - ${pack}`,
        `<p><strong>Nombre:</strong> ${name}</p>
         <p><strong>Email:</strong> ${email}</p>
         <p><strong>Horario:</strong> ${time}</p>
         <p><strong>Mensaje:</strong> ${message}</p>`
      ),
      // 2. Correo de confirmación para EL CLIENTE
      enviarEmail(
        email,
        `Confirmación de tu cita en Móstoles Hoops Lab - ${pack}`,
        `<p>Hola <strong>${name}</strong>,</p>
         <p>¡Gracias por reservar en Móstoles Hoops Lab! Tu cita para <strong>${pack}</strong> ha quedado registrada para el horario: <strong>${time}</strong>.</p>
         <p>Si necesitas hacer algún cambio, puedes responder directamente a este correo.</p>
         <p>¡Nos vemos en la pista!</p>`
      ),
    ]);

    if (!resAdmin.ok || !resCliente.ok) {
      throw new Error('Error en la respuesta de Brevo');
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudieron enviar los correos' });
  }
}
