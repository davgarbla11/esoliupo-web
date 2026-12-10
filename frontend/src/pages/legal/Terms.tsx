import LegalPage, { Section } from '../../components/LegalPage'

function Terms() {
  return (
    <LegalPage title="Términos y condiciones">
      <Section title="1. Aceptación">
        <p>
          Estas condiciones regulan el uso de la web de ESOLIUPO, del área privada y de las
          inscripciones en sus actividades. No sustituyen a los estatutos de la asociación.
        </p>
      </Section>
      <Section id="cuentas" title="2. Cuentas de socio">
        <ul>
          <li>La cuenta es personal. No compartas tu contraseña.</li>
          <li>Los datos que indiques deben ser verdaderos y estar actualizados.</li>
          <li>Avísanos si crees que alguien ha accedido a tu cuenta.</li>
          <li>
            Podemos suspender una cuenta si se incumplen estas condiciones o los estatutos, o si
            hay un riesgo de seguridad. Si se suspende tu cuenta, podrás pedir una explicación.
          </li>
          <li>Puedes solicitar la baja en cualquier momento desde «Mi perfil».</li>
        </ul>
      </Section>
      <Section title="3. Uso correcto">
        <p>No está permitido:</p>
        <ul>
          <li>Suplantar a otras personas o enviar datos falsos.</li>
          <li>Publicar contenido ilícito, ofensivo o que vulnere derechos de terceros.</li>
          <li>Intentar acceder a cuentas o datos ajenos, o interferir en el funcionamiento de la web.</li>
          <li>Usar los datos de otras personas para fines distintos de los de la asociación.</li>
        </ul>
        <p>
          Si encuentras un fallo de seguridad, te agradecemos que nos lo comuniques de forma
          responsable.
        </p>
      </Section>
      <Section id="inscripciones" title="4. Inscripción en eventos">
        <ul>
          <li>Las plazas son limitadas y se asignan por orden de inscripción hasta completar el aforo.</li>
          <li>La inscripción es personal y solo se admite una por persona y evento.</li>
          <li>Algunos eventos están reservados a socios.</li>
          <li>Si no puedes asistir, avísanos cuanto antes para liberar tu plaza.</li>
          <li>
            ESOLIUPO puede cancelar, aplazar o modificar un evento por causas justificadas. Lo
            comunicará a las personas inscritas por los medios disponibles.
          </li>
          <li>Durante el evento debes respetar a los demás, las instalaciones y las normas del recinto.</li>
        </ul>
        <p>
          Cómo tratamos tus datos al inscribirte se explica en la{' '}
          <a href="/privacidad#eventos">política de privacidad</a>.
        </p>
      </Section>
      <Section title="5. Contenidos que aportas">
        <p>
          Conservas los derechos sobre tu foto y los textos que publiques. Autorizas a ESOLIUPO a
          mostrarlos en la web mientras los mantengas publicados. Debes tener derecho a usarlos.
        </p>
      </Section>
      <Section title="6. Disponibilidad y responsabilidad">
        <p>
          La web se ofrece de forma gratuita y puede interrumpirse por mantenimiento o averías.
          ESOLIUPO responde de los daños en los casos en que la ley lo establezca.
        </p>
      </Section>
      <Section title="7. Cambios y legislación">
        <p>
          Podemos actualizar estas condiciones. Si el cambio es relevante, pediremos a los socios
          que las revisen. Se rigen por la legislación española, y los conflictos se someterán a
          los juzgados y tribunales que correspondan según la ley.
        </p>
      </Section>
    </LegalPage>
  )
}

export default Terms
