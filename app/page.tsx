export const instant = false;

import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import EmployeesChart from "./components/EmployeesChart";
import RecentAccessChart from "./components/RecentAccessChart";
import { requireUser } from "@/lib/auth";
import { getTotalActiveEmployees, getRecentAccessActivity } from "@/lib/db";

const modules = [
  {
    title: "Empleados",
    description:
      "Registro del personal, su área de trabajo y el alcance de su acceso.",
    icon: (
      <>
        <path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19" />
        <circle cx="10" cy="8" r="3.2" />
        <path d="M17 11.2a3 3 0 0 1 0 5.6M19.5 8.5a3.2 3.2 0 0 1 0 6" />
      </>
    ),
  },
  {
    title: "Tarjetas RFID",
    description:
      "Alta, asignación, historia y desactivación de credenciales activas.",
    icon: (
      <>
        <rect x="2.75" y="5" width="18.5" height="14" rx="2.5" />
        <path d="M2.75 9.5h18.5M6.5 14.5h4" />
      </>
    ),
  },
  {
    title: "Puertas y áreas",
    description:
      "Puntos de acceso numerados por área y estado operativo de cada puerta.",
    icon: (
      <>
        <path d="M5 21V4.5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4.5V21" />
        <path d="M3 21h18M9 12h.01" />
      </>
    ),
  },
  {
    title: "Registros de acceso",
    description:
      "Historial inmutable de ingresos aceptados y rechazados, con sus motivos.",
    icon: (
      <>
        <path d="M8 3.5h8a2 2 0 0 1 2 2V21H6V5.5a2 2 0 0 1 2-2Z" />
        <path d="M9.5 3.5V2.5h5v1M9 10h6M9 14h6M9 18h4" />
      </>
    ),
  },
  {
    title: "Instalaciones",
    description:
      "Sedes y recintos que agrupan las puertas y organizan la vigilancia.",
    icon: (
      <>
        <path d="M4 21V6l8-3 8 3v15M3 21h18" />
        <path d="M9 21v-5h6v5M8 9h.01M12 9h.01M16 9h.01M8 13h.01M16 13h.01" />
      </>
    ),
  },
];

const accessRules = [
  {
    title: "Acceso por área",
    description:
      "Cada persona solo puede abrir las puertas del área a la que pertenece.",
  },
  {
    title: "Tecnología",
    description:
      "El personal de Tecnología tiene alcance total por su rol administrador.",
  },
  {
    title: "Registro de rechazos",
    description:
      "Todo escaneo no autorizado queda registrado con su motivo, incluido el cambio de área.",
  },
];

async function EmployeesKpi() {
  const data = await getTotalActiveEmployees();
  return <EmployeesChart data={data} />;
}

async function RecentAccessKpi() {
  const data = await getRecentAccessActivity();
  return <RecentAccessChart data={data} />;
}

export default async function Home() {
  await requireUser();

  return (
    <main>
      <section
        id="inicio"
        className="border-b border-border bg-linear-to-b from-primary-light/70 via-background to-background"
      >
        <div className="mx-auto max-w-6xl px-6 py-16 text-center sm:py-24">
          <div className="mx-auto mb-6 flex w-fit items-center justify-center rounded-2xl bg-surface px-6 py-4 shadow-sm ring-1 ring-border">
            <Image
              src="/logo.png"
              alt="Logo del Servicio Integrado de Seguridad ECU 911"
              width={224}
              height={149}
              preload
              style={{ width: "auto", height: "auto" }}
              className="w-56 object-contain"
            />
          </div>

          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface px-4 py-1.5 text-xs font-semibold tracking-wide text-primary-dark shadow-sm">
            <span className="h-2 w-2 rounded-full bg-primary" />
            Servicio Integrado de Seguridad · ECU 911
          </span>

          <h1 className="mx-auto mb-5 max-w-3xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            RFID 911 · Gestión de Accesos
          </h1>

          <p className="mx-auto max-w-2xl text-lg leading-8 text-muted">
            Plataforma centralizada para administrar empleados, credenciales
            RFID, puertas y áreas, y consultar quién accede a cada recinto y
            cuándo. Las decisiones de acceso quedan registradas de forma
            trazable e inmutable.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="#modulos"
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
            >
              Explorar módulos
            </Link>

            <Link
              href="#reglas"
              className="rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-primary-dark shadow-sm transition hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2"
            >
              Ver reglas de acceso
            </Link>
          </div>
        </div>
      </section>

      <section id="modulos" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-primary">
              Plataforma
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Módulos del sistema
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted">
            Los módulos se implementan durante las próximas semanas siguiendo el
            modelo de datos y las prioridades acordadas por el equipo.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <article
              key={module.title}
              className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-border transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-primary-light text-primary-dark">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="h-6 w-6"
                >
                  <g
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {module.icon}
                  </g>
                </svg>
              </span>
              <h3 className="text-lg font-semibold text-foreground">
                {module.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                {module.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section id="kpis" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-10 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Indicadores clave de desempeño (KPI)
        </h2>
        <Suspense fallback={<p>Cargando indicadores...</p>}>
          <div className="grid gap-6 lg:grid-cols-2">
            <EmployeesKpi />
            <RecentAccessKpi />
          </div>
        </Suspense>
      </section>

      <section id="reglas" className="bg-foreground text-white">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-accent">
            Política de acceso
          </p>
          <h2 className="mb-8 text-2xl font-bold tracking-tight sm:text-3xl">
            Reglas de acceso
          </h2>

          <div className="grid gap-5 md:grid-cols-3">
            {accessRules.map((rule, index) => (
              <article
                key={rule.title}
                className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10"
              >
                <span className="mb-4 inline-grid h-8 w-8 place-items-center rounded-full bg-primary text-sm font-bold">
                  {index + 1}
                </span>
                <h3 className="text-lg font-semibold">{rule.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {rule.description}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-8 text-sm leading-6 text-slate-400">
            Un escaneo solo se acepta si la persona y su credencial están
            activas, la puerta y el área están habilitados y la regla de acceso
            correspondiente se cumple. Los demás casos se registran como
            rechazos con su motivo.
          </p>
        </div>
      </section>
    </main>
  );
}