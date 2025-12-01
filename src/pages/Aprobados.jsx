// src/pages/Aprobados.jsx  (ajusta la ruta según tu estructura)
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient"; // ajusta la ruta si es necesario
import "./Aprobados.css";

const Aprobados = () => {
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchAprobados = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        const { data, error } = await supabase
          .from("reporte")
          .select("*")
          .eq("estado", "aprobado")
          .order("actualizado_en", { ascending: false });

        if (error) throw error;
        setReportes(data || []);
      } catch (err) {
        console.error(err);
        setErrorMsg("No se pudieron cargar los reportes aprobados.");
      } finally {
        setLoading(false);
      }
    };

    fetchAprobados();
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
    return (
      <span className="badge-categoria">{labelMap[cat] || cat}</span>
    );
  };

  return (
    <div className="aprobados-page">
      <div className="aprobados-grid-overlay" />

      <div className="aprobados-inner">
        <header className="aprobados-header">
          <div>
            <h1 className="aprobados-title">Reportes aprobados</h1>
            <p className="aprobados-subtitle">
              Historial de vulnerabilidades validadas por el equipo de administración.
            </p>
          </div>
        </header>

        {errorMsg && (
          <div className="aprobados-message aprobados-message-error">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="aprobados-message">
            Cargando reportes aprobados...
          </div>
        ) : reportes.length === 0 ? (
          <div className="aprobados-empty">
            <p>No hay reportes aprobados todavía.</p>
            <p className="aprobados-empty-helper">
              Cuando apruebes un reporte desde la vista de pendientes, aparecerá en esta sección.
            </p>
          </div>
        ) : (
          <section className="aprobados-list">
            {reportes.map((reporte) => (
              <article key={reporte.id} className="aprobado-card">
                <div className="aprobado-card-header">
                  <div>
                    <h2 className="aprobado-title">{reporte.titulo}</h2>
                    <div className="aprobado-metadata">
                      {renderCategoria(reporte.categoria)}
                      {renderNivelRiesgo(reporte.nivel_riesgo)}
                      <span className="aprobado-id">ID #{reporte.id}</span>
                    </div>
                  </div>

                  <div className="aprobado-meta-right">
                    <span className="badge-estado-aprobado">Aprobado</span>
                    <span className="aprobado-fecha">
                      Aprobado el:{" "}
                      {reporte.actualizado_en
                        ? new Date(reporte.actualizado_en).toLocaleString()
                        : reporte.creado_en
                        ? new Date(reporte.creado_en).toLocaleString()
                        : "—"}
                    </span>
                  </div>
                </div>

                <p className="aprobado-descripcion">
                  {reporte.descripcion}
                </p>

                {reporte.enlace_informativo && (
                  <a
                    href={reporte.enlace_informativo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aprobado-link"
                  >
                    Ver enlace informativo
                  </a>
                )}

                <footer className="aprobado-footer">
                  <div className="aprobado-info-extra">
                    <span className="aprobado-creado-por">
                      Creado por ID usuario: {reporte.creado_por}
                    </span>
                    <span className="aprobado-aprobado-por">
                      Aprobado por ID admin: {reporte.aprobado_por ?? "—"}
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

export default Aprobados;
