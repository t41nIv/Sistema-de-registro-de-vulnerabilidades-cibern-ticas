import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./ListReportes.css";

// Opciones de filtros
const CATEGORIAS = [
  { value: "aplicacion_web", label: "Aplicación web" },
  { value: "red", label: "Red" },
  { value: "aplicacion_movil", label: "Aplicación móvil" },
  { value: "infraestructura", label: "Infraestructura" },
  { value: "phishing", label: "Phishing" },
  { value: "otro", label: "Otro" },
];

const NIVELES_RIESGO = [
  { value: "bajo", label: "Bajo" },
  { value: "medio", label: "Medio" },
  { value: "alto", label: "Alto" },
  { value: "critico", label: "Crítico" },
];

const ListReportes = () => {
  const [reportes, setReportes] = useState([]);
  const [userEmails, setUserEmails] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [filterCategoria, setFilterCategoria] = useState("todas");
  const [filterNivel, setFilterNivel] = useState("todos");

  useEffect(() => {
    const fetchReportes = async () => {
      setLoading(true);
      setErrorMsg("");

      // 1. Traer últimos 10 reportes
    const { data, error } = await supabase
        .from("reporte")
        .select("*")
        .eq("estado", "aprobado")        // Solo reportes aprobados
        .order("creado_en", { ascending: false })
        .limit(10);


      if (error) {
        console.error(error);
        setErrorMsg("No se pudieron cargar los reportes.");
        setLoading(false);
        return;
      }

      const reportesData = data || [];
      setReportes(reportesData);

      // 2. Con los reportes, armar lista de IDs de usuarios involucrados
      if (reportesData.length > 0) {
        const idsSet = new Set();

        reportesData.forEach((rep) => {
          if (rep.creado_por) idsSet.add(rep.creado_por);
          if (rep.aprobado_por) idsSet.add(rep.aprobado_por);
        });

        const idsArray = Array.from(idsSet);

        if (idsArray.length > 0) {
          const { data: usuariosData, error: usuariosError } = await supabase
            .from("usuario")
            .select("id, email")
            .in("id", idsArray);

          if (usuariosError) {
            console.error(usuariosError);
          } else if (usuariosData) {
            const map = {};
            usuariosData.forEach((u) => {
              map[u.id] = u.email;
            });
            setUserEmails(map);
          }
        }
      }

      setLoading(false);
    };

    fetchReportes();
  }, []);

  const formatFecha = (fecha) => {
    if (!fecha) return "";
    return new Date(fecha).toLocaleString("es-MX", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatCategoria = (categoria) => {
    if (!categoria) return "";
    return categoria.replace(/_/g, " ");
  };

  const getEstadoClass = (estado) => {
    switch (estado) {
      case "aprobado":
        return "badge-estado--aprobado";
      case "rechazado":
        return "badge-estado--rechazado";
      case "pendiente":
      default:
        return "badge-estado--pendiente";
    }
  };

  const getNivelClass = (nivel) => {
    switch (nivel) {
      case "bajo":
        return "badge-nivel--bajo";
      case "medio":
        return "badge-nivel--medio";
      case "alto":
        return "badge-nivel--alto";
      case "critico":
        return "badge-nivel--critico";
      default:
        return "";
    }
  };

  // Aplicar filtros en memoria (sobre los últimos 10)
  const filteredReportes = reportes.filter((rep) => {
    const matchCategoria =
      filterCategoria === "todas" || rep.categoria === filterCategoria;

    const matchNivel =
      filterNivel === "todos" || rep.nivel_riesgo === filterNivel;

    return matchCategoria && matchNivel;
  });

  return (
    <div className="reportes-page">
      <div className="reportes-grid-overlay" />

      <div className="reportes-content">
        <header className="reportes-header">
          <div className="reportes-header-pill">
            <span className="dot" />
            Listado de reportes
          </div>
          <h1 className="reportes-title">Últimos reportes registrados</h1>
          <p className="reportes-subtitle">
            Se muestran los <strong>10 reportes más recientes</strong> creados en
            el sistema. Puedes filtrar por{" "}
            <strong>categoría</strong> y <strong>nivel de riesgo</strong> para
            localizar rápidamente lo que te interesa.
          </p>
        </header>

        {/* Filtros */}
        <section className="reportes-filters">
          <div className="filter-group">
            <label htmlFor="filter-categoria" className="filter-label">
              Categoría
            </label>
            <select
              id="filter-categoria"
              className="filter-select"
              value={filterCategoria}
              onChange={(e) => setFilterCategoria(e.target.value)}
              disabled={loading || reportes.length === 0}
            >
              <option value="todas">Todas</option>
              {CATEGORIAS.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filter-nivel" className="filter-label">
              Nivel de riesgo
            </label>
            <select
              id="filter-nivel"
              className="filter-select"
              value={filterNivel}
              onChange={(e) => setFilterNivel(e.target.value)}
              disabled={loading || reportes.length === 0}
            >
              <option value="todos">Todos</option>
              {NIVELES_RIESGO.map((nivel) => (
                <option key={nivel.value} value={nivel.value}>
                  {nivel.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {loading && <div className="reportes-status">Cargando reportes...</div>}

        {errorMsg && !loading && (
          <div className="reportes-status error">{errorMsg}</div>
        )}

        {!loading && !errorMsg && reportes.length === 0 && (
          <div className="reportes-status empty">
            Todavía no hay reportes registrados.
          </div>
        )}

        {!loading &&
          !errorMsg &&
          reportes.length > 0 &&
          filteredReportes.length === 0 && (
            <div className="reportes-status empty">
              No hay reportes que coincidan con los filtros aplicados.
            </div>
          )}

        {!loading &&
          !errorMsg &&
          filteredReportes.length > 0 && (
            <section className="reportes-list">
              {filteredReportes.map((rep) => {
                const creadorEmail = userEmails[rep.creado_por];
                const aprobadorEmail = rep.aprobado_por
                  ? userEmails[rep.aprobado_por]
                  : null;

                return (
                  <article key={rep.id} className="reporte-card">
                    <div className="reporte-card-glow" />

                    <header className="reporte-header">
                      <div className="reporte-title-block">
                        <h2 className="reporte-title">{rep.titulo}</h2>
                        <p className="reporte-meta-text">
                          Creado el {formatFecha(rep.creado_en)}
                        </p>
                      </div>

                      <div className="reporte-badges">
                        <span
                          className={`badge badge-estado ${getEstadoClass(
                            rep.estado
                          )}`}
                        >
                          {rep.estado}
                        </span>
                        <span
                          className={`badge badge-nivel ${getNivelClass(
                            rep.nivel_riesgo
                          )}`}
                        >
                          Riesgo: {rep.nivel_riesgo}
                        </span>
                        <span className="badge badge-categoria">
                          {formatCategoria(rep.categoria)}
                        </span>
                      </div>
                    </header>

                    <p className="reporte-descripcion">
                      {rep.descripcion && rep.descripcion.length > 260
                        ? rep.descripcion.slice(0, 260) + "..."
                        : rep.descripcion}
                    </p>

                    {rep.enlace_informativo && (
                      <a
                        href={rep.enlace_informativo}
                        target="_blank"
                        rel="noreferrer"
                        className="reporte-link"
                      >
                        Ver enlace informativo
                      </a>
                    )}

                    <footer className="reporte-footer">
                      <span className="reporte-footer-text">
                        Creado por:{" "}
                        {creadorEmail || "Usuario desconocido"}
                        {rep.aprobado_por && (
                          <>
                            {" · "}
                            Aprobado por:{" "}
                            {aprobadorEmail || "Aprobador desconocido"}
                          </>
                        )}
                      </span>

                      {/* Botón de detalle opcional */}
                      {/* <Link to={`/reportes/${rep.id}`} className="reporte-detalle-btn">
                        Ver detalle
                      </Link> */}
                    </footer>
                  </article>
                );
              })}
            </section>
          )}
      </div>
    </div>
  );
};

export default ListReportes;
