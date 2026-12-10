import LegalPage, { Section } from '../../components/LegalPage'
import { ASSOCIATION } from '../../config/site'

function Cookies() {
  return (
    <LegalPage title="Política de cookies">
      <Section title="1. Qué son">
        <p>
          Las cookies son pequeños archivos que una web guarda en tu navegador. También existen
          tecnologías similares, como el almacenamiento local.
        </p>
      </Section>
      <Section title="2. Cuáles usamos">
        <p>
          <strong>Solo usamos las imprescindibles.</strong> No hay cookies publicitarias ni de
          análisis, y no rastreamos tu navegación.
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>De quién</th>
                <th>Para qué</th>
                <th>Duración</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>token</td>
                <td>ESOLIUPO</td>
                <td>Mantener tu sesión iniciada. Solo se crea al iniciar sesión.</td>
                <td>7 días</td>
              </tr>
              <tr>
                <td>esoliupo-sidebar-collapsed</td>
                <td>ESOLIUPO (almacenamiento local)</td>
                <td>Recordar si tienes plegado el menú del área privada.</td>
                <td>Hasta que la borres</td>
              </tr>
              <tr>
                <td>__cf_bm, cf_clearance</td>
                <td>Cloudflare</td>
                <td>
                  Proteger la web distinguiendo a las personas de los programas automáticos. Solo
                  aparecen cuando hace falta esa comprobación.
                </td>
                <td>
                  Según la{' '}
                  <a
                    href="https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    política de Cloudflare
                  </a>
                </td>
              </tr>
              <tr>
                <td>Cookies de Google</td>
                <td>Google</td>
                <td>
                  Identificarte si pulsas «Continuar con Google». Si no lo pulsas, no se cargan.
                </td>
                <td>
                  Según la{' '}
                  <a
                    href="https://policies.google.com/technologies/cookies?hl=es"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    política de Google
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="3. Por qué no te pedimos permiso">
        <p>
          El artículo 22.2 de la LSSI no exige consentimiento para las cookies estrictamente
          necesarias para prestar un servicio que has solicitado. Si algún día usamos otras, te
          pediremos permiso antes.
        </p>
      </Section>
      <Section title="4. Cómo eliminarlas">
        <p>
          Cerrar sesión elimina la cookie de sesión. También puedes borrarlas o bloquearlas en los
          ajustes de tu navegador, aunque sin ella no podrás entrar en el área privada.
        </p>
      </Section>
      <Section title="5. Contacto">
        <p>
          Para cualquier duda, escríbenos a{' '}
          <a href={`mailto:${ASSOCIATION.email}`}>{ASSOCIATION.email}</a>.
        </p>
      </Section>
    </LegalPage>
  )
}

export default Cookies
