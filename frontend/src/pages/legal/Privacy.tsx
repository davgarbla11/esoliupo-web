import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import LegalPage, { AssociationData, Section } from '../../components/LegalPage'
import { ASSOCIATION } from '../../config/site'

type Treatment = {
  id: string
  title: string
  data: string
  purpose: string
  basis: string
  retention: string
}

const TREATMENTS: Treatment[] = [
  {
    id: 'socios',
    title: 'Socios y colaboradores',
    data: 'Nombre, correo, rol y cargo, estado de la cuenta, contraseña cifrada y, si los añades, estudios, foto y enlaces de LinkedIn y GitHub. También tus inscripciones y solicitudes de baja.',
    purpose:
      'Gestionar tu pertenencia a la asociación, llevar el libro de socios, darte acceso al área privada y organizar formaciones.',
    basis:
      'La relación asociativa contigo (art. 6.1.b RGPD) y la obligación legal de mantener una relación de asociados (art. 6.1.c RGPD y art. 14 de la Ley Orgánica 1/2002).',
    retention:
      'Mientras seas socio. Tras la baja, la cuenta se desactiva y los datos se suprimen cuando lo pides o dejan de ser necesarios, salvo los que la ley obligue a conservar.',
  },
  {
    id: 'solicitudes',
    title: 'Solicitudes de ingreso',
    data: 'Nombre, correo, si estudias en la UPO y tu motivación.',
    purpose: 'Valorar tu solicitud y contestarte.',
    basis: 'Medidas previas a la relación asociativa, a petición tuya (art. 6.1.b RGPD).',
    retention: 'Un máximo de 12 meses desde la solicitud.',
  },
  {
    id: 'eventos',
    title: 'Inscripciones en eventos',
    data: 'Nombre, correo y las respuestas al formulario del evento.',
    purpose:
      'Reservar tu plaza, controlar el aforo, organizar el evento y avisarte de cambios. La Junta Directiva puede exportar el listado para organizarlo.',
    basis: 'La gestión de la inscripción que solicitas (art. 6.1.b RGPD).',
    retention: 'Un máximo de 12 meses desde la celebración del evento.',
  },
  {
    id: 'contacto',
    title: 'Formulario de contacto',
    data: 'Nombre, correo y mensaje.',
    purpose: 'Responder a tu consulta.',
    basis: 'Tu consentimiento al enviarnos la consulta (art. 6.1.a RGPD).',
    retention: 'Un máximo de 12 meses desde el mensaje.',
  },
  {
    id: 'web-publica',
    title: 'Publicación en «Quiénes somos»',
    data: 'Nombre, foto, estudios, enlaces profesionales y, en su caso, cargo.',
    purpose: 'Dar a conocer a las personas que forman la asociación.',
    basis:
      'Socios y colaboradores: tu consentimiento, que puedes retirar en «Mi perfil» (art. 6.1.a RGPD). Junta Directiva: el interés legítimo en dar a conocer a sus representantes (art. 6.1.f RGPD), con derecho a oponerte.',
    retention: 'Hasta que lo desactives, te opongas o dejes el cargo.',
  },
  {
    id: 'avisos',
    title: 'Avisos a socios por correo',
    data: 'Nombre y correo.',
    purpose: 'Informarte de los eventos y formaciones de la asociación.',
    basis:
      'El interés legítimo en mantener informados a sus socios (art. 6.1.f RGPD). Puedes desactivarlos en «Mi perfil» cuando quieras.',
    retention: 'Hasta que los desactives o dejes de ser socio.',
  },
  {
    id: 'seguridad',
    title: 'Seguridad de la web',
    data: 'Dirección IP, fecha, página solicitada y navegador. En las cuentas de la Junta y administradores, también las acciones realizadas.',
    purpose: 'Prevenir abusos, detectar ataques y resolver errores.',
    basis: 'El interés legítimo en proteger la web y los datos (art. 6.1.f RGPD).',
    retention: 'El registro de acciones, un máximo de 12 meses. Los registros técnicos del servidor se sustituyen periódicamente por otros nuevos.',
  },
]

function Privacy() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <LegalPage title="Política de privacidad">
      <Section title="1. Responsable">
        <p>El responsable del tratamiento de tus datos es:</p>
        <AssociationData />
        <p>
          Tratamos los datos conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica
          3/2018 (LOPDGDD).
        </p>
      </Section>

      <Section title="2. Qué datos tratamos y para qué">
        {TREATMENTS.map((item) => (
          <div
            key={item.id}
            id={item.id}
            className="scroll-mt-28 rounded-2xl border border-white/10 bg-white/5 p-5"
          >
            <h3>{item.title}</h3>
            <ul>
              <li>
                <strong>Datos:</strong> {item.data}
              </li>
              <li>
                <strong>Finalidad:</strong> {item.purpose}
              </li>
              <li>
                <strong>Base legal:</strong> {item.basis}
              </li>
              <li>
                <strong>Conservación:</strong> {item.retention}
              </li>
            </ul>
          </div>
        ))}
        <p>
          Los campos obligatorios están marcados. Sin ellos no podemos atender tu solicitud. No
          tomamos decisiones automatizadas ni elaboramos perfiles. Te pedimos que no incluyas
          datos sensibles, como los de salud, en los campos de texto libre.
        </p>
      </Section>

      <Section title="3. Quién recibe tus datos">
        <p>No vendemos ni cedemos tus datos, salvo obligación legal. Acceden a ellos:</p>
        <ul>
          <li>La Junta Directiva y los administradores de la web, solo para sus funciones.</li>
          <li>El proveedor de alojamiento de la web, como encargado del tratamiento.</li>
          <li>
            Cloudflare, Inc., como encargado del tratamiento. El tráfico de la web pasa por sus
            servidores para protegerla de ataques y cargarla más rápido.
          </li>
          <li>
            Google Ireland Limited, que presta el servicio de correo y, si eliges usarlo, el
            inicio de sesión con Google.
          </li>
          <li>
            El público, únicamente en lo que respecta a los datos publicados en «Quiénes somos».
          </li>
        </ul>
      </Section>

      <Section title="4. Transferencias internacionales">
        <p>
          Google y Cloudflare pueden tratar datos fuera del Espacio Económico Europeo,
          principalmente en Estados Unidos. Lo hacen al amparo del Marco de Privacidad de Datos UE-EE. UU. y de las cláusulas
          contractuales tipo aprobadas por la Comisión Europea.
        </p>
      </Section>

      <Section title="5. Tus derechos">
        <p>Puedes, de forma gratuita:</p>
        <ul>
          <li>Acceder a tus datos y pedir una copia.</li>
          <li>Rectificarlos o suprimirlos.</li>
          <li>Oponerte a su tratamiento o pedir que se limite.</li>
          <li>Recibirlos en un formato que puedas llevarte (portabilidad).</li>
          <li>Retirar tu consentimiento, sin que afecte a lo tratado antes.</li>
        </ul>
        <p>
          Escríbenos a <a href={`mailto:${ASSOCIATION.email}`}>{ASSOCIATION.email}</a> indicando qué
          derecho quieres ejercer. Responderemos en un mes como máximo y podremos pedirte que
          acredites tu identidad si tenemos dudas.
        </p>
        <p>
          Si crees que no hemos atendido bien tu petición, puedes reclamar ante la{' '}
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
            Agencia Española de Protección de Datos
          </a>
          .
        </p>
      </Section>

      <Section title="6. Menores de edad">
        <p>
          Los formularios de esta web están dirigidos a mayores de 14 años. Si eres menor de esa
          edad, deben enviarlos tus padres o tutores.
        </p>
      </Section>

      <Section title="7. Seguridad">
        <p>
          Aplicamos medidas técnicas y organizativas para proteger tus datos: conexión cifrada,
          contraseñas cifradas, accesos limitados según el rol y registro de las acciones de
          administración.
        </p>
      </Section>

      <Section title="8. Cambios">
        <p>
          Publicaremos aquí cualquier cambio. Si es relevante para los socios, les pediremos que lo
          revisen al entrar en su área privada.
        </p>
      </Section>
    </LegalPage>
  )
}

export default Privacy
