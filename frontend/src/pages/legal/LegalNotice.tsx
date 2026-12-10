import LegalPage, { AssociationData, Section } from '../../components/LegalPage'
import { SITE_URL } from '../../config/site'

function LegalNotice() {
  return (
    <LegalPage title="Aviso legal">
      <Section title="1. Titular de la web">
        <p>
          En cumplimiento del artículo 10 de la Ley 34/2002, de Servicios de la Sociedad de la
          Información y de Comercio Electrónico (LSSI), el titular de {SITE_URL} es la asociación
          sin ánimo de lucro ESOLIUPO:
        </p>
        <AssociationData />
      </Section>
      <Section title="2. Objeto">
        <p>
          La web informa sobre la asociación y sus actividades, permite contactar con ella,
          solicitar el ingreso como socio e inscribirse en eventos, y ofrece un área privada para
          los socios. Su uso es gratuito y se rige por los <a href="/terminos">términos y condiciones</a>.
        </p>
      </Section>
      <Section title="3. Propiedad intelectual">
        <p>
          El nombre, el logotipo, los textos y las imágenes de la web pertenecen a ESOLIUPO o se
          usan con permiso de sus titulares. No se permite su reproducción con fines comerciales
          sin autorización. El software y los contenidos publicados con licencia libre se rigen
          por su propia licencia.
        </p>
      </Section>
      <Section title="4. Enlaces externos">
        <p>
          La web puede contener enlaces a sitios de terceros. ESOLIUPO no controla su contenido ni
          responde de él, pero retirará cualquier enlace a contenido ilícito en cuanto tenga
          conocimiento efectivo.
        </p>
      </Section>
      <Section title="5. Responsabilidad">
        <p>
          ESOLIUPO procura que la información sea correcta y que la web esté disponible, aunque no
          puede garantizar la ausencia de errores o interrupciones. Nada de lo anterior limita los
          derechos que la ley reconoce a las personas usuarias.
        </p>
      </Section>
      <Section title="6. Legislación">
        <p>
          Este aviso se rige por la legislación española. Los conflictos se someterán a los
          juzgados y tribunales que correspondan según la ley.
        </p>
      </Section>
    </LegalPage>
  )
}

export default LegalNotice
