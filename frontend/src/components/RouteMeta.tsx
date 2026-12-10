import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SITE_URL } from '../config/site'

const PAGES: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'ESOLIUPO · Asociación de Software Libre de la UPO',
    description:
      'Asociación de estudiantes de Ingeniería Informática de la Universidad Pablo de Olavide (Sevilla). Talleres, hackathons, software libre y comunidad.',
  },
  '/quienes-somos': {
    title: 'Quiénes somos | ESOLIUPO',
    description: 'Conoce a la Junta Directiva, los socios y los colaboradores de ESOLIUPO, la asociación de software libre de la UPO.',
  },
  '/actividades': {
    title: 'Actividades y eventos | ESOLIUPO',
    description: 'Talleres, charlas, hackathons y eventos de ESOLIUPO en la Universidad Pablo de Olavide. Consulta las plazas e inscríbete.',
  },
  '/contacto': {
    title: 'Contacto | ESOLIUPO',
    description: 'Contacta con ESOLIUPO, la asociación de software libre de la Universidad Pablo de Olavide.',
  },
  '/unete': {
    title: 'Únete a la asociación | ESOLIUPO',
    description: 'Solicita tu ingreso en ESOLIUPO y participa en talleres, proyectos y hackathons en la UPO.',
  },
  '/aviso-legal': { title: 'Aviso legal | ESOLIUPO', description: 'Aviso legal de la web de ESOLIUPO.' },
  '/privacidad': {
    title: 'Política de privacidad | ESOLIUPO',
    description: 'Cómo trata ESOLIUPO los datos personales de socios, inscritos y visitantes.',
  },
  '/cookies': { title: 'Política de cookies | ESOLIUPO', description: 'Cookies que usa la web de ESOLIUPO.' },
  '/terminos': {
    title: 'Términos y condiciones | ESOLIUPO',
    description: 'Condiciones de uso de la web y de inscripción en eventos de ESOLIUPO.',
  },
}

function setTag(tag: 'meta' | 'link', key: string, name: string, attr: string, value: string | null) {
  let element = document.head.querySelector(`${tag}[${key}="${name}"]`)
  if (value === null) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement(tag)
    element.setAttribute(key, name)
    document.head.append(element)
  }
  element.setAttribute(attr, value)
}

function RouteMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
    const page = PAGES[path]
    const url = page ? `${SITE_URL}${path}` : null

    document.title = page?.title ?? 'ESOLIUPO'
    setTag('meta', 'name', 'robots', 'content', page ? null : 'noindex')
    setTag('meta', 'name', 'description', 'content', page?.description ?? null)
    setTag('link', 'rel', 'canonical', 'href', url)
    setTag('meta', 'property', 'og:title', 'content', page?.title ?? 'ESOLIUPO')
    setTag('meta', 'property', 'og:description', 'content', page?.description ?? null)
    setTag('meta', 'property', 'og:url', 'content', url)
  }, [pathname])

  return null
}

export default RouteMeta
