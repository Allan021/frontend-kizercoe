import { useEffect, useState } from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Demos: los links de prueba de cada producto, con su QR para abrirlos en el
 * teléfono del cliente: el QR inicia la sesión demo solo, sin dictar clave. Todas son cuentas demo con datos de
 * ejemplo de negocios hondureños (lempiras, ISV, CAI); se rearman solas.
 */

type Demo = { titulo: string; url: string; nota: string; cuenta?: { usuario: string; clave: string } };
type Grupo = { producto: string; demos: Demo[] };

// ponytail: lista fija; si cambian seguido, que la sirva la API.
const GRUPOS: Grupo[] = [
  {
    producto: 'KizerPOS',
    demos: [
      { titulo: 'Todas las demos', url: 'https://pos.kizercode.com/demo', nota: 'La página con todos los rubros.' },
      { titulo: 'Presentación', url: 'https://pos.kizercode.com/demo/presentar', nota: 'Para enseñarla en la visita.' },
      // Mismos rubros que KizerPos/apps/admin/app/demo/page.tsx (DEMOS).
      ...([
        ['pulperia', 'Pulpería', 'demo@pulperia.hn'],
        ['comercial', 'Comercial con sucursales', 'demo@comercial.hn'],
        ['bar', 'Bar con billar', 'demo@bar.hn'],
        ['barberia', 'Barbería', 'demo@barberia.hn'],
        ['repuestos', 'Repuestera', null],
        ['farmacia', 'Farmacia', null],
        ['ropa', 'Ropa', null],
        ['ferreteria', 'Ferretería', null],
      ] as const).map(([id, titulo, correo]) => ({
        titulo,
        url: correo ? `https://pos.kizercode.com/demo/entrar?cuenta=${id}` : `https://pos.kizercode.com/demo#${id}`,
        nota: correo ? 'El QR entra directo a la cuenta demo.' : 'Video del rubro (sin cuenta demo).',
        ...(correo ? { cuenta: { usuario: correo, clave: 'demo1234' } } : {}),
      })),
    ],
  },
  {
    producto: 'KizerResto',
    demos: [
      { titulo: 'Demo en vivo', url: 'https://pos.kizercode.com/resto#demo', nota: 'Restaurante La Fogata.' },
      { titulo: 'Carta QR', url: 'https://pos.kizercode.com/carta/lafogatademo', nota: 'Lo que ve el cliente en la mesa.' },
      { titulo: 'Menú en la tele', url: 'https://pos.kizercode.com/carta/lafogatademo/tv', nota: 'Para la pantalla del local.' },
      { titulo: 'Panel del restaurante', url: 'https://pos.kizercode.com/demo/entrar?cuenta=restaurante', nota: 'El QR entra directo a La Fogata.', cuenta: { usuario: 'demo@restaurante.hn', clave: 'demo1234' } },
    ],
  },
  {
    producto: 'Kizer Cobros',
    demos: [
      { titulo: 'Demo', url: 'https://cobros.kizercode.com/demo/', nota: 'Video y recorrido.' },
      { titulo: 'Entrar al sistema', url: 'https://cobros.kizercode.com/entrar-demo', nota: 'El QR entra directo a una copia propia de la demo (se borra sola al día).' },
    ],
  },
];

type QrLib = (tipo: number, nivel: string) => { addData(t: string): void; make(): void; createSvgTag(o: object): string };

// La misma librería que usa /socios; se carga una sola vez.
let cargaQr: Promise<QrLib> | null = null;
function usarQr() {
  const [lib, setLib] = useState<QrLib | null>(null);
  useEffect(() => {
    cargaQr ??= new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = '/vendor/qrcode-1.4.4.js';
      s.onload = () => ok((window as unknown as { qrcode: QrLib }).qrcode);
      s.onerror = mal;
      document.head.appendChild(s);
    });
    cargaQr.then(setLib).catch(() => { cargaQr = null; });
  }, []);
  return lib;
}

function svgQr(lib: QrLib, texto: string) {
  const q = lib(0, 'M');
  q.addData(texto);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
}

const copiar = (t: string, que: string) =>
  navigator.clipboard.writeText(t).then(() => toast.success(`${que} copiado`), () => toast.error('No se pudo copiar'));

export function PanelDemos() {
  const lib = usarQr();
  return (
    <div>
      <div className="mb-6">
        <h2 className="kzp-titulo">Demos</h2>
        <p className="kzp-sub">Para enseñar en la visita: el cliente escanea el QR y entra. Son cuentas de prueba con datos de negocios hondureños; nada de clientes reales.</p>
      </div>
      <div className="space-y-8">
        {GRUPOS.map((g) => (
          <section key={g.producto}>
            <h3 className="mb-3 text-lg font-semibold">{g.producto}</h3>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {g.demos.map((d) => (
                <article key={d.titulo} className="flex gap-4 rounded-2xl border bg-card p-4">
                  <div
                    className="h-28 w-28 shrink-0 rounded-xl bg-white p-1.5"
                    role="img"
                    aria-label={`QR de ${g.producto}: ${d.titulo}`}
                    dangerouslySetInnerHTML={{ __html: lib ? svgQr(lib, d.url) : '' }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{d.titulo}</p>
                    <p className="text-sm text-muted-foreground">{d.nota}</p>
                    <a href={d.url} target="_blank" rel="noreferrer" className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-sm underline">
                      <ExternalLink size={13} className="shrink-0" /> <span className="truncate">{d.url.replace('https://', '')}</span>
                    </a>
                    {d.cuenta && (
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                        <button className="kzp-chip inline-flex items-center gap-1" onClick={() => copiar(d.cuenta!.usuario, 'Usuario')}>
                          <Copy size={11} /> {d.cuenta.usuario}
                        </button>
                        <button className="kzp-chip inline-flex items-center gap-1" onClick={() => copiar(d.cuenta!.clave, 'Clave')}>
                          <Copy size={11} /> {d.cuenta.clave}
                        </button>
                      </div>
                    )}
                    <button className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:underline" onClick={() => copiar(d.url, 'Link')}>
                      <Copy size={11} /> Copiar link
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
