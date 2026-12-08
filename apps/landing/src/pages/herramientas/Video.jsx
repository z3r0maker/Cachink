/**
 * A calculator's explainer video, as the board «GrVideoEquilibrio» draws it.
 * Until someone taps, it is a still from the video served from this site: no
 * request reaches YouTube and no third-party cookie is set. A tap on the
 * picture or a chapter swaps in the no-cookie player, playing from there. The
 * summary, chapters and script stay on the page as text.
 */
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../../home/icons.jsx';
import { CANAL_URL, embedUrl, minutos } from './video-equilibrio.js';

function Pantalla({ video, desde, onPlay }) {
  const marco = useRef(null);
  useEffect(() => {
    if (desde !== null) marco.current?.focus();
  }, [desde]);
  if (desde !== null) {
    return (
      <iframe
        ref={marco}
        key={desde}
        className="hz-video-marco"
        src={embedUrl(video, desde)}
        title={`Video: ${video.titulo}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }
  return (
    <button
      type="button"
      className="hz-video-marco hz-video-poster"
      onClick={() => onPlay(0)}
      aria-label={`Reproducir el video: ${video.titulo} (${video.largo})`}
    >
      <img
        src={video.poster}
        srcSet={`${video.posterChico} 720w, ${video.poster} 1280w`}
        sizes="(max-width: 960px) 100vw, 720px"
        alt=""
        width="1280"
        height="720"
        loading="lazy"
        decoding="async"
      />
      <span className="hz-video-play" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="hz-video-largo mono" aria-hidden="true">
        {video.largo}
      </span>
    </button>
  );
}

function Partes({ video, onPlay }) {
  return (
    <nav aria-label="Partes del video" className="hz-video-partes">
      <span className="hz-video-eyebrow">Salta a una parte</span>
      {video.partes.map(([s, nombre]) => (
        <button key={s} type="button" className="hz-video-parte" onClick={() => onPlay(s)}>
          <span className="hz-video-t mono">{minutos(s)}</span>
          {nombre}
        </button>
      ))}
    </nav>
  );
}

export function Video({ video }) {
  const [desde, setDesde] = useState(null);
  const [a, b, c, d, e] = video.enCorto;
  return (
    <section className="hz-video" aria-labelledby="hz-video-h2">
      <div className="hz-video-cabeza">
        <span className="hz-video-eyebrow">Míralo en dos minutos</span>
        <h2 id="hz-video-h2">{video.encabezado}</h2>
      </div>
      <div className="hz-video-grid">
        <div className="hz-video-izq">
          <Pantalla video={video} desde={desde} onPlay={setDesde} />
          <span className="hz-video-nota">
            Al tocarlo, el video se carga desde YouTube. Con subtítulos en español.
          </span>
        </div>
        <div className="hz-video-der">
          <div className="hz-video-corto">
            <span className="hz-video-eyebrow">En corto</span>
            <p>
              {a}
              <b>{b}</b>
              {c}
              <b>{d}</b>
              {e}
            </p>
          </div>
          <Partes video={video} onPlay={setDesde} />
        </div>
      </div>
      <details className="hz-video-guion">
        <summary>
          <Icon name="chevron" size={20} />
          Leer lo que dice el video
        </summary>
        {video.partes.map(([s, nombre, texto]) => (
          <p key={s}>
            <span className="hz-video-t mono" title={nombre}>
              {minutos(s)}
            </span>
            {texto}
          </p>
        ))}
      </details>
      <a className="hz-video-canal" href={CANAL_URL} target="_blank" rel="me noopener">
        <Icon name="YouTube" size={20} />
        Más videos en el canal de Xangarro
      </a>
    </section>
  );
}
