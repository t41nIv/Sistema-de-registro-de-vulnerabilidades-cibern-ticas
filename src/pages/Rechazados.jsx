// src/pages/Rechazados.jsx  (ajusta la ruta según tu estructura)
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient"; // ajusta la ruta si es necesario
import "./Rechazados.css";

const Rechazados = () => {
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchRechazados = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        const { data, error } = await supabase
          .from("reporte")
          .select("*")
          .eq("estado", "rechazado")
          .order("actualizado_en", { ascending: false });

        if (error) throw error;
        setReportes(data || []);
      } catch (err) {
        console.error(err);
        setErrorMsg("No se pudieron cargar los reportes rechazados.");
      } finally {
        setLoading(false);
      }
    };

    fetchRechazados();
  }, []);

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
    return <span className="badge-categoria">{labelMap[cat] || cat}</span>;
  };

  return (
    <div className="rechazados-page">
      <div className="rechazados-grid-overlay" />

      <div className="rechazados-inner">
        <header className="rechazados-header">
          <div>
            <h1 className="rechazados-title">Reportes rechazados</h1>
            <p className="rechazados-subtitle">
              Historial de reportes que fueron revisados pero no aprobados.
            </p>
          </div>
        </header>

        {errorMsg && (
          <div className="rechazados-message rechazados-message-error">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="rechazados-message">
            Cargando reportes rechazados...
          </div>
        ) : reportes.length === 0 ? (
          <div className="rechazados-empty">
            <p>No hay reportes rechazados todavía.</p>
            <p className="rechazados-empty-helper">
              Cuando se rechace un reporte desde la vista de pendientes, aparecerá en esta sección.
            </p>
          </div>
        ) : (
          <section className="rechazados-list">
            {reportes.map((reporte) => (
              <article key={reporte.id} className="rechazado-card">
                <div className="rechazado-card-header">
                  <div>
                    <h2 className="rechazado-title">{reporte.titulo}</h2>
                    <div className="rechazado-metadata">
                      {renderCategoria(reporte.categoria)}
                      {renderNivelRiesgo(reporte.nivel_riesgo)}
                      <span className="rechazado-id">ID #{reporte.id}</span>
                    </div>
                  </div>

                  <div className="rechazado-meta-right">
                    <span className="badge-estado-rechazado">Rechazado</span>
                    <span className="rechazado-fecha">
                      Rechazado el:{" "}
                      {reporte.actualizado_en
                        ? new Date(reporte.actualizado_en).toLocaleString()
                        : reporte.creado_en
                        ? new Date(reporte.creado_en).toLocaleString()
                        : "—"}
                    </span>
                  </div>
                </div>

                <p className="rechazado-descripcion">
                  {reporte.descripcion}
                </p>

                {reporte.enlace_informativo && (
                  <a
                    href={reporte.enlace_informativo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rechazado-link"
                  >
                    Ver enlace informativo
                  </a>
                )}

                <footer className="rechazado-footer">
                  <div className="rechazado-info-extra">
                    <span className="rechazado-creado-por">
                      Creado por ID usuario: {reporte.creado_por}
                    </span>
                    <span className="rechazado-rechazado-por">
                      Rechazado por ID admin: {reporte.aprobado_por ?? "—"}
                    </span>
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

export default Rechazados;
