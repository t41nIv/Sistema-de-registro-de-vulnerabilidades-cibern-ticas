// src/pages/Pendientes.jsx  (ajusta la ruta según tu estructura)
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient"; // ajusta la ruta si es necesario
import { getCurrentUser } from "../utils/auth";    // helper que lee currentUser de localStorage
import "./Pendientes.css";

const Pendientes = () => {
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const fetchPendientes = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        const { data, error } = await supabase
          .from("reporte")
          .select("*")
          .eq("estado", "pendiente")
          .order("creado_en", { ascending: true });

        if (error) throw error;
        setReportes(data || []);
      } catch (err) {
        console.error(err);
        setErrorMsg("No se pudieron cargar los reportes pendientes.");
      } finally {
        setLoading(false);
      }
    };

    fetchPendientes();
  }, []);

  const handleAction = async (reporteId, nuevoEstado) => {
    setErrorMsg("");
    setSuccessMsg("");
    setActionLoadingId(reporteId);

    try {
      const currentUser = getCurrentUser();
      if (!currentUser || currentUser.rol !== "admin") {
        throw new Error("Solo un administrador puede realizar esta acción.");
      }

      const { error } = await supabase
        .from("reporte")
        .update({
          estado: nuevoEstado,
          aprobado_por: currentUser.id,
          actualizado_en: new Date().toISOString(),
        })
        .eq("id", reporteId);

      if (error) throw error;

      // Como ya no está pendiente, lo sacamos de la lista
      setReportes((prev) => prev.filter((rep) => rep.id !== reporteId));

      setSuccessMsg(
        `Reporte ${
          nuevoEstado === "aprobado" ? "aprobado" : "rechazado"
        } correctamente.`
      );
    } catch (err) {
      console.error(err);
      setErrorMsg("Ocurrió un error al actualizar el reporte.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const renderNivelRiesgo = (nivel) => {
    const label = {
      bajo: "Bajo",
      medio: "Medio",
      alto: "Alto",
      critico: "Crítico",
    }[nivel] || nivel;

    return (
      <span className={`badge-riesgo badge-riesgo-${nivel}`}>{label}</span>
    );
  };

  const renderCategoria = (cat) => {
    const labelMap = {
      aplicacion_web: "Aplicación web",
      red: "Red",
      aplicacion_movil: "Aplicación móvil",
      infraestructura: "Infraestructura",
      phishing: "Phishing",
      otro: "Otro",
    };
    return (
      <span className="badge-categoria">{labelMap[cat] || cat}</span>
    );
  };

  return (
    <div className="pendientes-page">
      <div className="pendientes-grid-overlay" />

      <div className="pendientes-inner">
        <header className="pendientes-header">
          <div>
            <h1 className="pendientes-title">Reportes pendientes</h1>
            <p className="pendientes-subtitle">
              Revisa, aprueba o rechaza los reportes enviados por los usuarios.
            </p>
          </div>
        </header>

        {errorMsg && (
          <div className="pendientes-message pendientes-message-error">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="pendientes-message pendientes-message-success">
            {successMsg}
          </div>
        )}

        {loading ? (
          <div className="pendientes-message">
            Cargando reportes pendientes...
          </div>
        ) : reportes.length === 0 ? (
          <div className="pendientes-empty">
            <p>No hay reportes pendientes por ahora.</p>
            <p className="pendientes-empty-helper">
              Cuando un usuario registre un nuevo reporte aparecerá aquí.
            </p>
          </div>
        ) : (
          <section className="pendientes-list">
            {reportes.map((reporte) => (
              <article key={reporte.id} className="pendiente-card">
                <div className="pendiente-card-header">
                  <div>
                    <h2 className="pendiente-title">{reporte.titulo}</h2>
                    <div className="pendiente-metadata">
                      {renderCategoria(reporte.categoria)}
                      {renderNivelRiesgo(reporte.nivel_riesgo)}
                      <span className="pendiente-id">ID #{reporte.id}</span>
                    </div>
                  </div>

                  <div className="pendiente-meta-right">
                    <span className="badge-estado">Pendiente</span>
                    <span className="pendiente-fecha">
                      Creado:{" "}
                      {reporte.creado_en
                        ? new Date(reporte.creado_en).toLocaleString()
                        : "—"}
                    </span>
                  </div>
                </div>

                <p className="pendiente-descripcion">
                  {reporte.descripcion}
                </p>

                {reporte.enlace_informativo && (
                  <a
                    href={reporte.enlace_informativo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pendiente-link"
                  >
                    Ver enlace informativo
                  </a>
                )}

                <footer className="pendiente-footer">
                  <div className="pendiente-info-extra">
                    <span className="pendiente-creado-por">
                      Creado por ID usuario: {reporte.creado_por}
                    </span>
                  </div>

                  <div className="pendiente-actions">
                    <button
                      type="button"
                      className="btn-rechazar"
                      disabled={actionLoadingId === reporte.id}
                      onClick={() => handleAction(reporte.id, "rechazado")}
                    >
                      {actionLoadingId === reporte.id
                        ? "Procesando..."
                        : "Rechazar"}
                    </button>
                    <button
                      type="button"
                      className="btn-aprobar"
                      disabled={actionLoadingId === reporte.id}
                      onClick={() => handleAction(reporte.id, "aprobado")}
                    >
                      {actionLoadingId === reporte.id
                        ? "Procesando..."
                        : "Aprobar"}
                    </button>
                  </div>
                </footer>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
};

export default Pendientes;
