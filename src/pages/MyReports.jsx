// src/pages/MyReports.jsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { getCurrentUser } from "../utils/auth";
import "./MyReports.css";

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

const ESTADOS = [
  { value: "todos", label: "Todos" },
  { value: "pendiente", label: "Pendiente" },
  { value: "aprobado", label: "Aprobado" },
  { value: "rechazado", label: "Rechazado" },
];

const MyReports = () => {
  const [reportes, setReportes] = useState([]);
  const [adminEmails, setAdminEmails] = useState({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [filterEstado, setFilterEstado] = useState("todos");
  const [filterCategoria, setFilterCategoria] = useState("todas");
  const [filterNivel, setFilterNivel] = useState("todos");

  const [currentUser] = useState(() => getCurrentUser());

  useEffect(() => {
    const fetchMyReports = async () => {
      setLoading(true);
      setErrorMsg("");

      if (!currentUser || !currentUser.id) {
        setErrorMsg("No se encontró la sesión del usuario.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("reporte")
        .select("*")
        .eq("creado_por", currentUser.id)
        .order("creado_en", { ascending: false });

      if (error) {
        console.error(error);
        setErrorMsg("No se pudieron cargar tus reportes.");
        setLoading(false);
        return;
      }

      const misReportes = data || [];
      setReportes(misReportes);

      // Emails de admins (aprobado_por)
      if (misReportes.length > 0) {
        const adminIdsSet = new Set();
        misReportes.forEach((rep) => {
          if (rep.aprobado_por) adminIdsSet.add(rep.aprobado_por);
        });

        const idsArray = Array.from(adminIdsSet);
        if (idsArray.length > 0) {
          const { data: adminsData, error: adminsError } = await supabase
            .from("usuario")
            .select("id, email")
            .in("id", idsArray);

          if (adminsError) {
            console.error(adminsError);
          } else if (adminsData) {
            const map = {};
            adminsData.forEach((u) => {
              map[u.id] = u.email;
            });
            setAdminEmails(map);
          }
        }
      }

      setLoading(false);
    };

    fetchMyReports();
  }, [currentUser]);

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

  const formatEstadoLabel = (estado) => {
    if (!estado) return "";
    return estado.charAt(0).toUpperCase() + estado.slice(1);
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

  // Filtros en memoria
  const filteredReportes = reportes.filter((rep) => {
    const matchEstado =
      filterEstado === "todos" || rep.estado === filterEstado;

    const matchCategoria =
      filterCategoria === "todas" || rep.categoria === filterCategoria;

    const matchNivel =
      filterNivel === "todos" || rep.nivel_riesgo === filterNivel;

    return matchEstado && matchCategoria && matchNivel;
  });

  return (
    <div className="myreports-page">
      <div className="myreports-grid-overlay" />

      <div className="myreports-content">
        <header className="myreports-header">
          <div className="myreports-header-pill">
            <span className="dot" />
            Mis reportes
          </div>
          <h1 className="myreports-title">Reportes creados por ti</h1>
          <p className="myreports-subtitle">
            Aquí puedes ver todos los reportes que has registrado en el sistema.
            Se muestran ordenados del más <strong>reciente</strong> al más{" "}
            <strong>antiguo</strong>. Usa los filtros para localizar algo
            concreto.
          </p>

          {currentUser && currentUser.email && (
            <p className="myreports-user">
              Sesión actual: <span>{currentUser.email}</span>
            </p>
          )}

          {reportes.length > 0 && !loading && !errorMsg && (
            <p className="myreports-count">
              Total de reportes: <span>{reportes.length}</span>
            </p>
          )}
        </header>

        {/* Filtros */}
        <section className="myreports-filters">
          <div className="filter-group">
            <label htmlFor="filter-estado" className="filter-label">
              Estado
            </label>
            <select
              id="filter-estado"
              className="filter-select"
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
              disabled={loading || reportes.length === 0}
            >
              {ESTADOS.map((est) => (
                <option key={est.value} value={est.value}>
                  {est.label}
                </option>
              ))}
            </select>
          </div>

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

        {loading && (
          <div className="myreports-status">Cargando tus reportes...</div>
        )}

        {errorMsg && !loading && (
          <div className="myreports-status error">{errorMsg}</div>
        )}

        {!loading && !errorMsg && reportes.length === 0 && (
          <div className="myreports-status empty">
            Todavía no has registrado ningún reporte.
          </div>
        )}

        {!loading &&
          !errorMsg &&
          reportes.length > 0 &&
          filteredReportes.length === 0 && (
            <div className="myreports-status empty">
              No hay reportes que coincidan con los filtros aplicados.
            </div>
          )}

        {!loading &&
          !errorMsg &&
          filteredReportes.length > 0 && (
            <section className="myreports-list">
              {filteredReportes.map((rep) => {
                const adminEmail = rep.aprobado_por
                  ? adminEmails[rep.aprobado_por]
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
                          {formatEstadoLabel(rep.estado)}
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

                    {/* 👉 Nueva línea con leyenda del estatus */}
                    <div className={`reporte-status-line status-${rep.estado}`}>
                      Estatus del reporte:{" "}
                      <span>{formatEstadoLabel(rep.estado)}</span>
                    </div>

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
                        {currentUser?.email || "Usuario actual"}
                        {rep.aprobado_por && (
                          <>
                            {" · "}
                            Aprobado por:{" "}
                            {adminEmail || "Administrador desconocido"}
                          </>
                        )}
                      </span>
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

export default MyReports;
