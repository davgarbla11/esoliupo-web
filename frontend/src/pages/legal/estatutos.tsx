import React, { useState } from 'react';

interface Article {
  id: string;
  number: string;
  title: string;
  content: React.ReactNode;
}

interface Chapter {
  id: string;
  title: string;
  articles: Article[];
}

const STATUTES_DATA: Chapter[] = [
  {
    id: 'capitulo-1',
    title: 'Capítulo 1 - Disposiciones generales',
    articles: [
      {
        id: 'art-1',
        number: 'Artículo 1',
        title: 'Denominación y naturaleza',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Con la denominación de <strong>ASOCIACIÓN DE ESTUDIANTES DE SOFTWARE LIBRE UPO (ESOLIUPO)</strong>, se constituye en Sevilla, el día 18 de marzo de 2022, una organización de naturaleza asociativa y sin ánimo de lucro, al amparo de lo dispuesto en el artículo 22 de la Constitución Española, en la Ley Orgánica 1/2002, de 22 de marzo, reguladora del Derecho de Asociación y demás disposiciones vigentes dictadas en desarrollo y aplicación de aquella, en la Ley 4/2006 de 23 de junio, de Asociaciones de Andalucía, así como en las disposiciones normativas concordantes.
            </li>
            <li>
              El régimen de la Asociación se determinará por lo dispuesto en los presentes Estatutos.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-2',
        number: 'Artículo 2',
        title: 'Personalidad y capacidad',
        content: (
          <p>
            La Asociación constituida tiene personalidad jurídica propia y plena capacidad de obrar, pudiendo realizar, en consecuencia, todos aquellos actos que sean necesarios para el cumplimiento de la finalidad para la que ha sido creada, con sujeción a lo establecido en el ordenamiento jurídico.
          </p>
        ),
      },
      {
        id: 'art-3',
        number: 'Artículo 3',
        title: 'Nacionalidad y domicilio',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>La Asociación que se crea tiene nacionalidad española.</li>
            <li>
              El domicilio social de la Asociación se radicará en la Universidad Pablo de Olavide, Avenida Rectora Rosario Valpuesta, número 1, CP 41089. Dos Hermanas, Sevilla.
            </li>
            <li>
              El cambio de domicilio requerirá acuerdo de la Asamblea General, convocada específicamente con tal objeto, y la modificación de los presentes Estatutos.
            </li>
            <li>
              El acuerdo de la Asamblea General deberá ser comunicado al Registro de Asociaciones en el plazo de un mes, y sólo producirá efectos, tanto para los asociados como para los terceros, desde que se produzca la inscripción.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-4',
        number: 'Artículo 4',
        title: 'Ámbito de actuación',
        content: (
          <p>
            El ámbito territorial en el que la asociación va a desarrollar principalmente sus actividades es provincial.
          </p>
        ),
      },
      {
        id: 'art-5',
        number: 'Artículo 5',
        title: 'Duración',
        content: <p>La Asociación se constituye por tiempo indefinido.</p>,
      },
    ],
  },
  {
    id: 'capitulo-2',
    title: 'Capítulo 2 - Objeto de la asociación',
    articles: [
      {
        id: 'art-6',
        number: 'Artículo 6',
        title: 'Fines',
        content: (
          <ol className="list-decimal pl-5 space-y-3">
            <li>
              <p className="mb-1">Los fines de la Asociación son los siguientes:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Promoción del software libre.</li>
                <li>Promover el desarrollo de software conociendo las herramientas Open Source.</li>
                <li>Formación de estudiantes y usuarios externos en materias de software libre y ciberseguridad.</li>
                <li>Realización de eventos universitarios enfocados al desarrollo de nuevas tecnologías.</li>
              </ul>
            </li>
            <li>
              <p className="mb-1">Y para su consecución se desarrollarán las siguientes actividades:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Hackatón solidario por los ODS.</li>
                <li>Charlas organizadas por los socios de la asociación con temática de Software Libre y Ciberseguridad.</li>
                <li>Asistencia a eventos relacionados con software libre y ciberseguridad.</li>
                <li>Jornadas mensuales de formación en nuevas tecnologías.</li>
              </ul>
            </li>
          </ol>
        ),
      },
    ],
  },
  {
    id: 'capitulo-3',
    title: 'Capítulo 3 - Asamblea General',
    articles: [
      {
        id: 'art-7',
        number: 'Artículo 7',
        title: 'Asamblea General',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>El órgano supremo de gobierno de la Asociación es la Asamblea General, integrada por la totalidad de los socios.</li>
            <li>Adopta sus acuerdos por el principio mayoritario o de democracia interna y deberá reunirse, al menos, una vez al año.</li>
            <li>Las Asambleas podrán tener carácter ordinario y extraordinario, y serán convocadas en la forma que se indica en los presentes Estatutos.</li>
          </ol>
        ),
      },
      {
        id: 'art-8',
        number: 'Artículo 8',
        title: 'Convocatoria',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Las Asambleas serán convocadas por la persona titular de la Presidencia, a iniciativa propia, por acuerdo de la Junta Directiva o por solicitud de un número de personas asociadas no inferior al 10 por 100.
            </li>
            <li>
              Acordada por la Junta Directiva la convocatoria de una Asamblea General, la persona titular de la Presidencia la convocará en el plazo máximo de quince días naturales desde la adopción del acuerdo. Entre la convocatoria y el día señalado para la celebración de la Asamblea habrá de mediar, al menos, quince días hábiles.
            </li>
            <li>
              <p className="mb-1">
                La solicitud de convocatoria efectuada por los socios contendrá el orden del día de la sesión, y adjuntará los documentos o información que fuere necesaria para la adopción de los acuerdos siempre que dicha documentación o información haya de ser tenida en cuenta para ello.
              </p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>La solicitud habrá de ser presentada ante la Secretaría de la Asociación; una vez sellada se devolverá una copia al solicitante.</li>
                <li>
                  La persona titular de la Secretaría de la Asociación, después de comprobar los requisitos formales (número de socios, convocatoria y documentación, en su caso), dará cuenta inmediata a la Presidencia, para que, en el plazo de quince días naturales desde su presentación, convoque la Asamblea que habrá de celebrarse dentro del plazo de treinta días naturales a contar desde la solicitud. Si la solicitud careciera de los requisitos formales, la persona titular de la Secretaría la tendrá por no formulada, procediendo a su archivo con comunicación a la persona asociada que encabece la lista o firmas.
                </li>
                <li>
                  Si la persona titular de la Presidencia no convocara la Asamblea dentro de los plazos establecidos en el párrafo anterior, los promotores estarán legitimados para proceder a la convocatoria de la Asamblea General, expresando dichos extremos en la convocatoria, que irá firmada por la persona que encabece las firmas o lista de la solicitud.
                </li>
              </ol>
            </li>
          </ol>
        ),
      },
      {
        id: 'art-9',
        number: 'Artículo 9',
        title: 'Forma de la convocatoria',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              La convocatoria efectuada por las personas legitimadas para ello, de conformidad con lo dispuesto en el artículo anterior, deberá ser comunicada y expuesta en el tablón de anuncios si existiera, con una antelación de quince días naturales a la celebración de la Asamblea.
            </li>
            <li>
              La convocatoria deberá contener el orden del día, así como el lugar, fecha y hora de su celebración en primera y en segunda convocatoria.
            </li>
            <li>
              La documentación necesaria e información que haya de ser tenida en cuenta para la adopción de los acuerdos estará a disposición de los socios en la Secretaría de la Asociación, con una antelación mínima de quince días hábiles a la celebración de la Asamblea.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-10',
        number: 'Artículo 10',
        title: 'Asamblea General ordinaria',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">
                La Asamblea General ordinaria se celebrará, al menos, una vez al año dentro de los cuatro meses siguientes al cierre del ejercicio, al objeto de tratar los siguientes puntos del orden del día:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Lectura y aprobación, si procede, del acta de la sesión anterior (sea Asamblea general ordinaria o extraordinaria).</li>
                <li>Examen de la memoria de actividades y aprobación, si procede, de la gestión de la Junta Directiva.</li>
                <li>Renovación de la Junta Directiva.</li>
                <li>Aprobación, si procede, del Programa de actividades.</li>
              </ul>
            </li>
          </ol>
        ),
      },
      {
        id: 'art-11',
        number: 'Artículo 11',
        title: 'Asamblea General extraordinaria',
        content: (
          <div>
            <p className="mb-2">
              Para la adopción de cualquier acuerdo diferente de los citados en el artículo anterior se requerirá la convocatoria de Asamblea General Extraordinaria y, en concreto, para tratar de los siguientes:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Modificación de los estatutos.</li>
              <li>Disolución de la Asociación.</li>
              <li>Nombramiento de la Junta Directiva.</li>
              <li>Disposición y enajenación de bienes.</li>
              <li>Constitución de una Federación, Confederación o Unión de Asociaciones o su integración en ella si ya existiera.</li>
              <li>Aprobación del cambio de domicilio, que entraña la modificación de los estatutos.</li>
            </ul>
          </div>
        ),
      },
      {
        id: 'art-12',
        number: 'Artículo 12',
        title: 'Constitución',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              La Asamblea General, tanto ordinaria como extraordinaria, quedará válidamente constituida en primera convocatoria, cuando concurran, presentes o representados, al menos un tercio de los asociados; en segunda convocatoria, cualquiera que sea el número de asistentes asociados.
            </li>
            <li>
              Para el cómputo de socios o número de votos total, las representaciones o delegaciones efectuadas por los socios se presentarán a la persona titular de la Secretaría al inicio de la sesión.
            </li>
            <li>
              Las personas que van a ejercer la Presidencia y la Secretaría de la Asamblea serán designadas al inicio de la reunión.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-13',
        number: 'Artículo 13',
        title: 'Adopción de acuerdos',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Todos los asuntos se debatirán y votarán conforme figuren en el orden del día. La persona que ejerza la Presidencia iniciará el debate, abriendo un primer turno de intervenciones en el que se hará uso de la palabra previa su autorización; asimismo, moderará los debates, pudiendo abrir un segundo turno de intervenciones o conceder la palabra por alusiones.
            </li>
            <li>
              Los acuerdos de la Asamblea General se adoptarán por mayoría simple de las personas presentes o representadas, cuando los votos afirmativos superen a los negativos.
            </li>
            <li>
              No obstante, requerirán mayoría cualificada, que resultará cuando los votos afirmativos superen la mitad de los emitidos por las personas asociadas presentes o representadas, los acuerdos relativos a disolución de la asociación, modificación de los Estatutos, disposición o enajenación de bienes y remuneración de los miembros de la Junta Directiva.
            </li>
            <li>
              Los acuerdos de la Asamblea General que afecten a la denominación de la Asociación, domicilio, fines y actividades estatutarias, ámbito de actuación y otras modificaciones estatutarias, así como los relativos a la designación de los miembros de la Junta Directiva, apertura y cierre de delegaciones, constitución de federaciones, confederaciones y uniones, disolución, se comunicarán al Registro de Asociaciones para su inscripción, en el plazo de un mes desde que se produzca el acuerdo.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-14',
        number: 'Artículo 14',
        title: 'Delegaciones de voto o representaciones',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              La representación o delegación de voto sólo será válida para la sesión o convocatoria por la que se expida, siendo nula cualquier delegación o representación indefinida.
            </li>
            <li>
              La representación o delegación de voto deberá constar por escrito, con indicación de los datos personales, número de asociado de la persona delegante y representada y firmado y rubricado por ambas.
            </li>
          </ol>
        ),
      },
    ],
  },
  {
    id: 'capitulo-4',
    title: 'Capítulo 4 - Órgano de representación',
    articles: [
      {
        id: 'art-15',
        number: 'Artículo 15',
        title: 'Definición y mandato',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              La Junta Directiva es el órgano colegiado que gestiona, administra y representa los intereses de la asociación, sin perjuicio de las potestades de la Asamblea General como órgano soberano.
            </li>
            <li>
              Su mandato tendrá una duración de 2 años; transcurrido dicho periodo se procederá a su renovación y consiguiente inscripción registral. La Asamblea General para el nombramiento o renovación de la Junta Directiva deberá convocarse con anterioridad a la finalización del mandato establecido.
            </li>
            <li>
              Los miembros de la Junta Directiva que hubieran agotado el plazo para el cual fueron elegidos continuarán ostentando sus cargos, en funciones, hasta el momento en que se produzca la aceptación de las personas que les sustituyan.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-16',
        number: 'Artículo 16',
        title: 'Composición y cargos',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              La Junta Directiva estará formada por 4 miembros; de ellos, se designarán los cargos de Presidente/a, Vicepresidente/a, Secretario/a y Tesorero/a, siendo vocales el resto.
            </li>
            <li>Todos los miembros serán designados y revocados por la Asamblea General.</li>
            <li>El ejercicio del cargo será personal, sin que pueda delegarse el voto en las sesiones de la Junta Directiva.</li>
            <li>En el caso de disponer solo de 3 miembros, la Secretaría y Tesorería serán ostentados por el mismo miembro.</li>
          </ol>
        ),
      },
      {
        id: 'art-17',
        number: 'Artículo 17',
        title: 'Elección',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">Para formar parte de la Junta Directiva serán requisitos:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Ser mayor de edad.</li>
                <li>Ser estudiante de grado, máster o doctorado de la Universidad Pablo de Olavide a 31 de diciembre del año que se convoquen las elecciones.</li>
                <li>Estar en pleno uso de los derechos civiles y no estar incurso o incursa en los motivos de incompatibilidad establecidos en la legislación vigente.</li>
              </ul>
            </li>
            <li>
              Los miembros de la Junta Directiva serán elegidos, entre los socios, en Asamblea General Extraordinaria, de conformidad con lo dispuesto en el artículo 11 de los Estatutos.
            </li>
            <li>
              Convocada Asamblea General para la designación de la Junta Directiva, los socios que pretendan ejercer su derecho a ser elegidos, tendrán que presentar su candidatura con una antelación, como mínimo, de veinticuatro horas a la celebración de la Asamblea.
            </li>
            <li>
              Producida una vacante, la Junta Directiva podrá designar a otra persona que forme parte de ésta para su sustitución provisional, hasta que se produzca la elección definitiva por la Asamblea General convocada al efecto.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-18',
        number: 'Artículo 18',
        title: 'Cese',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">Los miembros de la Junta Directiva cesarán en sus respectivos cargos por las siguientes causas:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Por muerte o declaración de fallecimiento.</li>
                <li>Por incapacidad, inhabilitación o incompatibilidad, de acuerdo con lo establecido en el ordenamiento jurídico.</li>
                <li>Por resolución judicial.</li>
                <li>
                  Por transcurso del periodo de su mandato. No obstante, hasta tanto no se proceda por la Asamblea General la elección de la nueva Junta Directiva, aquélla continuará en funciones, debiéndose expresar dicho carácter en cuantos documentos hayan de firmar en función de los respectivos cargos.
                </li>
                <li>Por renuncia voluntaria, comunicada por escrito a la Junta Directiva.</li>
                <li>Por acuerdo adoptado con las formalidades estatutarias, por la Asamblea General.</li>
                <li>Por la pérdida de la condición de persona asociada.</li>
                <li>Por cese de los estudios indicados en los requisitos del artículo 17.</li>
              </ol>
            </li>
            <li>Los ceses y nombramientos se comunicarán al Registro de Asociaciones, para su debida constancia y publicidad.</li>
          </ol>
        ),
      },
      {
        id: 'art-19',
        number: 'Artículo 19',
        title: 'La Presidencia',
        content: (
          <div>
            <p className="mb-2">Corresponde a la persona que ostente la Presidencia:</p>
            <ol className="list-[lower-alpha] pl-5 space-y-1">
              <li>Representar legalmente a la Asociación ante toda clase de personas, autoridades y entidades públicas o privadas.</li>
              <li>Convocar las reuniones de la Junta Directiva y de la Asamblea General, presidirlas, dirigir sus debates, suspender y levantar las sesiones.</li>
              <li>
                Ejecutar los acuerdos de la Junta Directiva y de la Asamblea General, pudiendo para ello realizar toda clase de actos y contratos y firmar aquellos documentos necesarios a tal fin, sin perjuicio de que por cada órgano en el ejercicio de sus competencias, al adoptar los acuerdos, se faculte expresamente para su ejecución a cualquier otra persona miembro de la Junta Directiva.
              </li>
              <li>Cumplir y hacer cumplir los acuerdos de la Junta Directiva y Asamblea General.</li>
              <li>Ordenar pagos y autorizar gastos.</li>
              <li>Dirimir con su voto los empates en las votaciones.</li>
              <li>Visar las actas y certificaciones de los acuerdos de la Junta Directiva y Asamblea General.</li>
              <li>
                Adoptar cualquier medida urgente que la buena marcha de la Asociación aconseje o en el desarrollo de sus funciones resulte necesaria o conveniente, sin perjuicio de dar cuenta posteriormente a la Junta Directiva.
              </li>
              <li>Ejercer cuantas otras funciones sean inherentes a su condición de Presidente de la Junta Directiva y de la Asociación.</li>
            </ol>
          </div>
        ),
      },
      {
        id: 'art-20',
        number: 'Artículo 20',
        title: 'La Vicepresidencia',
        content: (
          <p>
            Corresponderá a quien ostente la Vicepresidencia realizar las funciones de la Presidencia en los casos de estar vacante el cargo por ausencia o enfermedad, pudiendo actuar también en representación de la Asociación en aquellos supuestos en que así se acuerde por la Junta Directiva o Asamblea General.
          </p>
        ),
      },
      {
        id: 'art-21',
        number: 'Artículo 21',
        title: 'La Secretaría',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">Corresponde a quien ostente la Secretaría las siguientes funciones:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Asistir a las sesiones de la Junta Directiva y Asamblea y redactar y autorizar sus actas.</li>
                <li>Efectuar la convocatoria de las sesiones de la Junta Directiva y de la Asamblea.</li>
                <li>Dar cuenta inmediata a la Presidencia de la solicitud de convocatoria efectuada por los socios en la forma prevista en el artículo 8 de los presentes Estatutos.</li>
                <li>
                  Recibir y cursar los actos de comunicación de los miembros de la Junta Directiva y de los socios así como las notificaciones, peticiones de datos, rectificaciones, certificaciones o cualquiera otra clase de escritos de los que deba tener conocimiento.
                </li>
                <li>Tramitar los acuerdos sociales inscribibles a los Registros que correspondan.</li>
                <li>Preparar el despacho de los asuntos, así como la documentación que haya de ser utilizada o tenida en cuenta.</li>
                <li>Expedir certificaciones de los acuerdos aprobados y cualesquiera otras certificaciones, con el visto bueno de la Presidencia, así como los informes que fueren necesarios.</li>
                <li>Tener bajo su responsabilidad y custodia el archivo, documentos y libros de la Asociación, a excepción del/los libros de contabilidad.</li>
                <li>Cualesquiera otras funciones inherentes a la Secretaría.</li>
              </ol>
            </li>
            <li>
              En los casos de ausencia o enfermedad y, en general, cuando concurra alguna causa justificada, la persona titular de la Secretaría será sustituida por el vocal de menor edad.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-22',
        number: 'Artículo 22',
        title: 'La Tesorería',
        content: (
          <div>
            <p className="mb-2">Corresponde a quien ostente la Tesorería:</p>
            <ol className="list-[lower-alpha] pl-5 space-y-1">
              <li>Recaudar los fondos de la Asociación, custodiarlos e invertirlos en la forma determinada por la Junta Directiva.</li>
              <li>Efectuar los pagos, con el visto bueno de la Presidencia.</li>
              <li>Intervenir con su firma todos los documentos de cobros y pagos, con el visto bueno conforme de la Presidencia.</li>
              <li>La llevanza de los libros de contabilidad y el cumplimiento de las obligaciones fiscales, en plazo y forma, de la Asociación.</li>
              <li>
                La elaboración del anteproyecto de Presupuestos para su aprobación por la Junta Directiva y posterior sometimiento a la Asamblea General. De la misma forma se procederá respecto al Estado General de Cuentas para su aprobación anual por la Asamblea.
              </li>
              <li>Cualesquiera otras inherentes a su condición titular de la Tesorería, como responsable de la gestión económica financiera.</li>
            </ol>
          </div>
        ),
      },
      {
        id: 'art-23',
        number: 'Artículo 23',
        title: 'Vocales',
        content: (
          <p>
            Los vocales tendrán las obligaciones propias de su cargo como miembros de la Junta Directiva, así como las que la propia Junta les encomiende por la creación de delegaciones o comisiones de trabajo.
          </p>
        ),
      },
      {
        id: 'art-24',
        number: 'Artículo 24',
        title: 'Apoderamientos',
        content: <p>La Junta Directiva podrá nombrar apoderados generales o especiales.</p>,
      },
      {
        id: 'art-25',
        number: 'Artículo 25',
        title: 'Convocatorias y sesiones',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Para la válida constitución de la Junta Directiva, a efectos de la celebración de sesiones, deliberaciones y adopción de acuerdos, deberán estar presentes la mitad de sus miembros requiriéndose, necesariamente, la presencia del titular de la Presidencia y de la Secretaría o de quienes les sustituyan.
            </li>
            <li>
              La Junta Directiva se reunirá, al menos, una vez al trimestre y cuantas veces como sea preciso para la buena marcha de la Asociación, previa convocatoria realizada por la Presidencia, a iniciativa propia o de cualquiera de sus miembros.
            </li>
            <li>
              La convocatoria de sus reuniones se realizará con los requisitos formales (orden del día, lugar y fecha...), y se hará llegar con una antelación mínima de 48 horas a su celebración.
            </li>
            <li>
              Las deliberaciones seguirán el mismo régimen señalado en el artículo 13 para la Asamblea General. Los acuerdos se adoptarán por mayoría simple de los votos emitidos, dirimiendo el voto la Presidencia, en caso de empate.
            </li>
            <li>
              No podrá adoptarse acuerdo alguno que no figure en el orden del día, salvo que, estando presentes la totalidad de los miembros que componen la Junta Directiva, lo acuerden por unanimidad.
            </li>
            <li>
              Igualmente quedará válidamente constituida la Junta Directiva sin convocatoria previa, cuando estando presentes todos sus miembros, así se acordare por unanimidad, estándose a lo mencionado en el apartado anterior en cuanto a los acuerdos. Las Juntas así constituidas recibirán la denominación de Junta Directiva Universal.
            </li>
            <li>
              A las sesiones de la Junta Directiva podrán asistir, con voz y sin voto, aquellas personas previamente citadas o invitadas por la Presidencia cuyas funciones serán exclusivamente de asesoramiento.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-26',
        number: 'Artículo 26',
        title: 'Atribuciones',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">La Junta Directiva tendrá las siguientes atribuciones:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Elaborar el Plan de Actividades.</li>
                <li>Otorgar apoderamientos generales o especiales.</li>
                <li>Organizar y desarrollar las actividades aprobadas por la Asamblea General.</li>
                <li>Aprobar el Proyecto de Presupuesto para su aprobación definitiva por la Asamblea General.</li>
                <li>Aprobar el estado de cuentas elaborado por la Tesorería, para su aprobación definitiva, si procediere, por la Asamblea General.</li>
                <li>Elaborar la Memoria anual de actividades para su informe a la Asamblea General.</li>
                <li>
                  Crear Comisiones de Trabajo que estime conveniente, para el desarrollo de las funciones encomendadas y las actividades aprobadas, así como para cualesquiera otras cuestiones derivadas del cumplimiento de los fines sociales. Dichas comisiones regularán su funcionamiento interno en la forma que se acuerden por éstas en su primera sesión constitutiva.
                </li>
                <li>Resolver las solicitudes relativas a la admisión de socios.</li>
              </ol>
            </li>
          </ol>
        ),
      },
      {
        id: 'art-27',
        number: 'Artículo 27',
        title: 'Obligaciones y responsabilidades de los miembros de la Junta Directiva',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Son obligaciones de los miembros de la Junta Directiva, a título enunciativo, cumplir y hacer cumplir los fines de la Asociación, concurrir a las reuniones a las que sean convocados, desempeñar el cargo con la debida diligencia de un representante leal y cumplir en sus actuaciones con lo determinado en las disposiciones legales vigentes y en los presentes Estatutos.
            </li>
            <li>
              Los miembros de la Junta Directiva responderán frente a la Asociación de los daños y perjuicios que causen por actos contrarios a la Ley o a los Estatutos o por los realizados negligentemente. Quedarán exentos de responsabilidad quienes se opusieren expresamente al acuerdo determinante de tales actos o no hubiere participado en su adopción.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-28',
        number: 'Artículo 28',
        title: 'Carácter gratuito del cargo',
        content: (
          <p>
            Los miembros de la Junta Directiva ejercerán su cargo gratuitamente, sin que en ningún caso puedan recibir retribución por el desempeño de su función, sin perjuicio del derecho a ser reembolsados en los gastos ocasionados en ejercicio de los cargos, siempre que éstos se encuentren debida y formalmente justificados.
          </p>
        ),
      },
    ],
  },
  {
    id: 'capitulo-5',
    title: 'Capítulo 5 - Disposiciones comunes a los órganos de gobierno',
    articles: [
      {
        id: 'art-29',
        number: 'Artículo 29',
        title: 'Actas',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              De cada sesión que celebren la Asamblea General y la Junta Directiva se levantará acta por la persona titular de la Secretaría, que especificará necesariamente el quórum alcanzado para la válida constitución, el orden del día de la reunión, las circunstancias del lugar y tiempo en que se han celebrado, los puntos principales de las deliberaciones, así como el contenido de los acuerdos adoptados; en las actas del órgano de representación figurarán, necesariamente, los asistentes.
            </li>
            <li>
              A solicitud de las personas asociadas en el acta figurará, en su caso, el voto contrario al acuerdo adoptado, su abstención y los motivos que la justifiquen o el sentido de su voto favorable. Asimismo, cualquier miembro tiene derecho a solicitar la transcripción íntegra de su intervención o propuesta, siempre que aporte en el acto o en el plazo de cuarenta y ocho horas el texto que se corresponda fielmente con su intervención, haciéndose así constar en el acta o uniéndose copia a ésta.
            </li>
            <li>
              Las actas se aprobarán en la misma o en la siguiente sesión; no obstante lo anterior, la persona titular de la Secretaría podrá emitir certificaciones sobre los acuerdos específicos que se hayan adoptado, haciendo constar expresamente que el acta está pendiente de su ulterior aprobación.
            </li>
            <li>
              Las actas serán firmadas por la persona titular de la Secretaría y visadas por la Presidencia; todas las actas de reuniones de los órganos de gobierno y representación deberán reflejarse en el correspondiente libro de actas.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-30',
        number: 'Artículo 30',
        title: 'Impugnación de acuerdos',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Los acuerdos de la Asamblea General y Junta Directiva podrán ser impugnados ante el orden jurisdiccional civil en la forma legalmente establecida.
            </li>
            <li>
              Los asociados podrán impugnar los acuerdos y actuaciones de la asociación que estimen contrarios a los estatutos dentro del plazo de cuarenta días, a partir de la fecha de su adopción, instando su rectificación o anulación y la suspensión preventiva en su caso, o acumulando ambas pretensiones por los trámites establecidos en la Ley de Enjuiciamiento Civil.
            </li>
            <li>
              En tanto se resuelven las contiendas de orden interno que puedan suscitarse en la asociación, las solicitudes de constancia registral que se formulen sobre las cuestiones controvertidas sólo darán lugar a anotaciones provisionales.
            </li>
          </ol>
        ),
      },
    ],
  },
  {
    id: 'capitulo-6',
    title: 'Capítulo 6 - Socios',
    articles: [
      {
        id: 'art-31',
        number: 'Artículo 31',
        title: 'Clases',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">Dentro de la Asociación existirán las siguientes clases de socios:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Socios fundadores, que serán aquéllos que participen en el acto de constitución de la Asociación.</li>
                <li>Socios de número, que serán los que ingresen después de la constitución de la Asociación.</li>
                <li>
                  Socios de honor, los que por su prestigio o por haber contribuido de modo relevante a la dignificación y desarrollo de la asociación, se hagan acreedores de tal distinción. Para otorgar dicho nombramiento deberá ser presentado por la Junta Directiva o por 1/3 de los socios y ser aprobado en asamblea general ordinaria por mayoría absoluta.
                </li>
              </ol>
            </li>
            <li>La asociación dispondrá de una relación actualizada de sus asociados.</li>
          </ol>
        ),
      },
      {
        id: 'art-32',
        number: 'Artículo 32',
        title: 'Adquisición de la condición de persona asociada',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Para adquirir la condición de persona asociada se requiere ser persona física o jurídica (debiéndose estar conformada por los miembros de la comunidad universitaria) y estar interesada en el desarrollo de los fines de la Asociación.
            </li>
            <li>
              Las personas físicas deben ser miembros de la comunidad universitaria con plena capacidad de obrar y no estar sujetas a ninguna condición legal para el ejercicio del derecho. Las personas jurídicas de naturaleza asociativa requerirán el acuerdo expreso de su órgano competente, y las de naturaleza institucional, el acuerdo de su órgano rector.
            </li>
            <li>
              La solicitud para adquirir la condición de persona asociada, siempre que se cumplan con los requisitos regulados estatutariamente, será aceptada por la Junta Directiva.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-33',
        number: 'Artículo 33',
        title: 'Pérdida de la condición de persona asociada',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">La condición de persona asociada se perderá por alguna de las siguientes causas:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>
                  Por su libre voluntad. Para ello será suficiente la presentación de renuncia escrita dirigida a la Junta Directiva, presentada ante la Secretaría de la Asociación. Los efectos serán inmediatos, desde la fecha de su presentación.
                </li>
                <li>Por incumplimiento grave de los presentes Estatutos o de los acuerdos válidamente adoptados por los órganos sociales.</li>
              </ol>
            </li>
            <li>
              Para la pérdida de la condición de persona asociada por esta causa, será requisito indispensable el acuerdo motivado de la Junta Directiva, adoptado por dos tercios del número de votos legalmente emitidos. Toda persona asociada tendrá derecho a ser informada de los hechos que den lugar a la expulsión y a ser oída con carácter previo a la adopción de dicho acuerdo.
            </li>
            <li>
              En el supuesto de sanción de separación de la persona asociada se requerirá, en todo caso, la ratificación de la Asamblea General.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-34',
        number: 'Artículo 34',
        title: 'Derechos',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">Son derechos de los socios de número y fundadores:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Participar en las Asambleas con voz y voto.</li>
                <li>Ser electores y elegibles para los cargos directivos.</li>
                <li>
                  Ser informados acerca de la composición de los órganos de gobierno y representación de la asociación, de su estado de cuentas y del desarrollo de su actividad.
                </li>
                <li>
                  Ser oídos con carácter previo a la adopción de medidas disciplinarias contra ellos y ser informados de los hechos que den lugar a tales medidas, debiendo ser motivado el acuerdo que, en su caso, imponga la sanción.
                </li>
                <li>Acceder a la documentación de la asociación, a través de la Junta Directiva.</li>
                <li>
                  Participar en las actividades de la asociación y utilizar los bienes e instalaciones de uso común de la Asociación, con respeto a igual derecho del resto de los socios.
                </li>
              </ol>
            </li>
            <li>
              Los socios de honor tendrán los mismos derechos que los fundadores y número a excepción de los previstos en los apartados a) y b) del anterior apartado. No obstante lo anterior, podrán asistir a las Asambleas Generales con voz pero sin voto.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-35',
        number: 'Artículo 35',
        title: 'Obligaciones',
        content: (
          <div>
            <p className="mb-2">Son deberes de los socios fundadores y de número:</p>
            <ol className="list-[lower-alpha] pl-5 space-y-1">
              <li>Compartir las finalidades de la asociación y colaborar para la consecución de las mismas.</li>
              <li>Cumplir el resto de obligaciones que resulten de las disposiciones estatutarias.</li>
              <li>Acatar y cumplir los acuerdos válidamente adoptados por la Junta Directiva y la Asamblea General.</li>
            </ol>
          </div>
        ),
      },
    ],
  },
  {
    id: 'capitulo-7',
    title: 'Capítulo 7 - Régimen económico',
    articles: [
      {
        id: 'art-36',
        number: 'Artículo 36',
        title: 'Patrimonio fundacional',
        content: <p>El patrimonio fundacional o inicial de la Asociación en el momento de su constitución es de 0,00 euros.</p>,
      },
      {
        id: 'art-37',
        number: 'Artículo 37',
        title: 'Titularidad de bienes y derechos',
        content: (
          <p>
            La Asociación deberá figurar como titular de todos los bienes y derechos que integran su patrimonio, los cuales se harán constar en su inventario y se inscribirán, en su caso, en los Registros Públicos correspondientes.
          </p>
        ),
      },
      {
        id: 'art-38',
        number: 'Artículo 38',
        title: 'Recursos económicos',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">La Asociación, para el desarrollo de sus actividades, se financiará con:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Los recursos que provengan del rendimiento de su patrimonio, en su caso.</li>
                <li>Los donativos o subvenciones que pudieran ser concedidas por personas físicas o jurídicas, públicas o privadas.</li>
                <li>Donaciones, herencias o legados, aceptadas por la Junta Directiva.</li>
                <li>Los ingresos provenientes de sus actividades.</li>
              </ol>
            </li>
            <li>
              Los beneficios obtenidos por la Asociación, derivados del ejercicio de actividades económicas, incluidas las prestaciones de servicios, deberán destinarse exclusivamente al cumplimiento de sus fines, sin que quepa en ningún caso su reparto entre los asociados ni entre sus cónyuges o personas que convivan con aquéllos con análoga relación de afectividad, ni entre sus parientes, ni su cesión gratuita a personas físicas o jurídicas con interés lucrativo.
            </li>
          </ol>
        ),
      },
      {
        id: 'art-39',
        number: 'Artículo 39',
        title: 'Ejercicio económico, presupuesto y contabilidad',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>El ejercicio económico coincidirá con el año natural; comenzará el 1 de enero y su cierre tendrá lugar el 31 de diciembre de cada año.</li>
            <li>
              Anualmente la Junta Directiva confeccionará el Presupuesto y será aprobado en Asamblea General. Con la aprobación del Presupuesto quedarán aprobadas las cuotas ordinarias para el ejercicio correspondiente.
            </li>
            <li>
              Para la aprobación de cuotas extraordinarias, habrá de convocarse Asamblea General Extraordinaria, salvo que la Asociación careciere de liquidez y la disposición y gasto correspondiente fueren urgentes, en cuyo caso bastará la adopción del acuerdo por la Junta Directiva, previo informe de la Tesorería y ulterior ratificación en Asamblea General, que habrá de aprobarse en el plazo de treinta días siguientes a la adopción del acuerdo por la Junta Directiva.
            </li>
            <li>La Asamblea General aprobará anualmente las cuentas de la Asociación, una vez finalizado el ejercicio presupuestario al que correspondan.</li>
            <li>La Junta Directiva deberá llevar una contabilidad que permita obtener la imagen fiel del patrimonio, del resultado y de la situación financiera de la entidad.</li>
          </ol>
        ),
      },
    ],
  },
  {
    id: 'capitulo-8',
    title: 'Capítulo 8 - Disolución y aplicación del capital social',
    articles: [
      {
        id: 'art-40',
        number: 'Artículo 40',
        title: 'Disolución',
        content: (
          <div>
            <p className="mb-2">La Asociación se disolverá por las siguientes causas:</p>
            <ol className="list-[lower-alpha] pl-5 space-y-1">
              <li>Por acuerdo adoptado por mayoría cualificada en Asamblea General Extraordinaria.</li>
              <li>Por las causas que se determinan en el artículo 39 del Código Civil.</li>
              <li>Por sentencia judicial firme.</li>
              <li>Por las causas que se determinen en los presentes Estatutos.</li>
            </ol>
          </div>
        ),
      },
      {
        id: 'art-41',
        number: 'Artículo 41',
        title: 'Liquidación',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Acordada la disolución de la Asociación, se abre el periodo de liquidación, hasta el fin del cual la entidad conservará su personalidad jurídica.
            </li>
            <li>
              Los miembros de la Junta Directiva en el momento de la disolución se convierten en liquidadores, salvo que los designe expresamente la Asamblea General o la persona titular del Juzgado que, en su caso, acuerde la disolución.
            </li>
            <li>
              <p className="mb-1">Corresponde a los liquidadores:</p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Velar por la integridad del patrimonio de la Asociación.</li>
                <li>Concluir las operaciones pendientes y efectuar las nuevas que sean precisas para la liquidación.</li>
                <li>Cobrar los créditos de la Asociación.</li>
                <li>Liquidar el patrimonio y pagar a los acreedores.</li>
                <li>Aplicar los bienes sobrantes a los fines previstos por los Estatutos.</li>
                <li>Solicitar la cancelación de los asientos en el Registro.</li>
              </ol>
            </li>
            <li>
              En caso del patrimonio obtenido mediante las ayudas y/o subvenciones otorgadas por la Universidad Pablo de Olavide se deberán revertir estas en beneficio de la propia universidad.
            </li>
            <li>
              El remanente neto que resulte de la liquidación se entregará directamente a una entidad pública o privada sin ánimo de lucro con fines similares a los de la Asociación, que haya destacado en el ejercicio de sus actividades.
            </li>
            <li>
              En caso de insolvencia de la Asociación, la Junta Directiva o, en su caso, los liquidadores, han de promover inmediatamente el oportuno procedimiento concursal ante el Juzgado competente.
            </li>
          </ol>
        ),
      },
    ],
  },
  {
    id: 'capitulo-9',
    title: 'Capítulo 9 - Comunicaciones de la asociación con la Universidad',
    articles: [
      {
        id: 'art-42',
        number: 'Artículo 42',
        title: 'Comunicación del estado de la asociación con la Universidad',
        content: (
          <div>
            <p className="mb-2">
              Durante el mes de Septiembre de cada año la presidencia deberá comunicar al Vicerrectorado de Estudiantes de la universidad la siguiente información:
            </p>
            <ol className="list-[lower-alpha] pl-5 space-y-1">
              <li>Memoria anual de actividades realizadas.</li>
              <li>Programa anual de actividades que se prevean realizar.</li>
              <li>Cualquier modificación en la composición de la Junta Directiva y la relación de socios, así como de algún otro dato reflejado en la Ficha de Inscripción.</li>
              <li>Cualquier modificación de sus Estatutos y normas de funcionamiento.</li>
            </ol>
          </div>
        ),
      },
      {
        id: 'art-43',
        number: 'Artículo 43',
        title: 'Comunicaciones de carácter urgente de la asociación con la Universidad',
        content: (
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              <p className="mb-1">
                Se deberá comunicar de carácter urgente al Vicerrectorado de Estudiantes de la universidad si sucediese cualquiera de los siguientes casos:
              </p>
              <ol className="list-[lower-alpha] pl-5 space-y-1">
                <li>Dimisión o cese de cargos de la Junta Directiva.</li>
                <li>Participación en procesos judiciales como demandante o demandado.</li>
                <li>Cualquier decisión que afecte gravemente al desarrollo normal de la asociación o su relación con la Universidad Pablo de Olavide.</li>
                <li>Cuando se haya producido una brecha de seguridad.</li>
              </ol>
            </li>
            <li>
              Dicha comunicación se realizará mediante registro general de la universidad indicando el carácter urgente y remitiéndose al vicerrectorado de estudiantes.
            </li>
            <li>
              En el supuesto 1.d. &quot;Cuando se haya producido una brecha de seguridad&quot; se comunicará a su vez a la Agencia Española de Protección de Datos.
            </li>
          </ol>
        ),
      },
    ],
  },
];

export const EstatutosESOLIUPO: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<string>('all');

  const filteredChapters = STATUTES_DATA.filter((chapter) =>
    selectedChapter === 'all' ? true : chapter.id === selectedChapter
  )
    .map((chapter) => ({
      ...chapter,
      articles: chapter.articles.filter((article) => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.toLowerCase();
        return (
          article.number.toLowerCase().includes(term) ||
          article.title.toLowerCase().includes(term)
        );
      }),
    }))
    .filter((chapter) => chapter.articles.length > 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 text-slate-800 dark:text-slate-100">
      {/* Cabecera */}
      <header className="mb-10 border-b border-slate-200 dark:border-slate-700 pb-6">
        <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold tracking-wider uppercase rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
          Normativa Interna
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">
          Estatutos de la Asociación de Estudiantes de Software Libre UPO
        </h1>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400">
          Modificados en Asamblea General Extraordinaria del 19 de marzo de 2026.
        </p>
      </header>

      {/* Buscador y filtro por capítulo */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Buscar por número o título de artículo (ej. Junta Directiva, Socios...)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <select
          value={selectedChapter}
          onChange={(e) => setSelectedChapter(e.target.value)}
          className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">Todos los capítulos</option>
          {STATUTES_DATA.map((chapter) => (
            <option key={chapter.id} value={chapter.id}>
              {chapter.title}
            </option>
          ))}
        </select>
      </div>

      {/* Índice rápido */}
      <nav aria-label="Índice de capítulos" className="mb-10 p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          Índice de contenidos
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
          {STATUTES_DATA.map((chapter) => (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
              >
                {chapter.title}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#disposiciones"
              className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
            >
              Disposiciones adicional y transitoria
            </a>
          </li>
        </ul>
      </nav>

      {/* Contenido de los capítulos */}
      <main className="space-y-12">
        {filteredChapters.map((chapter) => (
          <section key={chapter.id} id={chapter.id} className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white border-l-4 border-emerald-500 pl-3 mb-6">
              {chapter.title}
            </h2>
            <div className="space-y-6">
              {chapter.articles.map((article) => (
                <article
                  key={article.id}
                  id={article.id}
                  className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-sm"
                >
                  <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
                    {article.number}. {article.title}
                  </h3>
                  <div className="text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                    {article.content}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}

        {/* Disposiciones finales */}
        {(selectedChapter === 'all' && !searchTerm.trim()) && (
          <section id="disposiciones" className="scroll-mt-24 space-y-6 pt-6 border-t border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white border-l-4 border-emerald-500 pl-3 mb-6">
              Disposiciones
            </h2>

            <article className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
                Disposición adicional única
              </h3>
              <p className="text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                En todo cuanto no esté previsto en los presentes Estatutos se aplicará la Ley Orgánica 1/2002, de 22 de marzo, reguladora del Derecho de Asociación, la Ley 4/2006, de 23 de junio, de Asociaciones de Andalucía, la Normativa de Asociaciones Universitarias aprobada en acuerdo del Consejo de Gobierno de la Universidad Pablo de Olavide, de 28 de marzo de 2006, (BUPO nº 0, Abril 2006) y demás disposiciones complementarias.
              </p>
            </article>

            <article className="p-5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-400 mb-3">
                Disposición transitoria única
              </h3>
              <p className="text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300">
                La modificación de los presentes estatutos entrará en vigor el día posterior a la celebración de la asamblea general extraordinaria y su remisión a la Junta de Andalucía.
              </p>
            </article>
          </section>
        )}
      </main>
    </div>
  );
};

export default EstatutosESOLIUPO;
