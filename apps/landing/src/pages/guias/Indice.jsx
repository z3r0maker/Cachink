/**
 * «En esta guía»: on a wide screen a list beside the article that marks the
 * part being read; on a phone a closed panel under «La respuesta corta».
 */
import { useEffect, useState } from 'react';

/** The id of the last section whose top has passed the upper third of the screen. */
function useSeccionActiva(ids) {
  const [activa, setActiva] = useState(ids[0]);
  useEffect(() => {
    const leer = () => {
      const tope = window.innerHeight / 3;
      let actual = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= tope) actual = id;
      }
      setActiva(actual);
    };
    leer();
    window.addEventListener('scroll', leer, { passive: true });
    return () => window.removeEventListener('scroll', leer);
  }, [ids]);
  return activa;
}

export function Indice({ toc }) {
  const activa = useSeccionActiva(toc.map(([, id]) => id));
  return (
    <nav className="gu-toc" aria-label="En esta guía">
      <span className="gu-lbl">EN ESTA GUÍA</span>
      {toc.map(([t, id]) => (
        <a
          key={id}
          href={`#${id}`}
          className={id === activa ? 'on' : undefined}
          aria-current={id === activa ? 'location' : undefined}
        >
          {t}
        </a>
      ))}
    </nav>
  );
}

export function IndiceMovil({ toc }) {
  const cerrar = (e) => {
    e.currentTarget.closest('details')?.removeAttribute('open');
  };
  return (
    <details className="gu-tocm">
      <summary>
        En esta guía
        <span className="gu-flex" />
        <span className="gu-partes">{toc.length} partes</span>
        <svg viewBox="0 0 24 24" width="20" height="20" className="gu-trazo" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <nav aria-label="En esta guía, para el teléfono">
        {toc.map(([t, id]) => (
          <a key={id} href={`#${id}`} onClick={cerrar}>
            {t}
          </a>
        ))}
      </nav>
    </details>
  );
}
