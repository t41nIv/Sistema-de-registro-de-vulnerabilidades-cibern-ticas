// src/pages/CreateReport.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { getCurrentUser } from "../utils/auth";
import "./CreateReport.css";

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

const CreateReport = () => {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();

  const [formData, setFormData] = useState({
    titulo: "",
    descripcion: "",
    categoria: "",
    nivel_riesgo: "",
    enlace_informativo: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!currentUser || !currentUser.id) {
    // Puedes también redirigir a /login si prefieres
    return (
      <div className="create-report-page">
        <div className="create-report-grid-overlay" />
        <div className="create-report-content">
          <div className="create-report-card">
            <p className="create-report-status error">
              No se encontró una sesión activa. Inicia sesión para crear un
              reporte.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const { titulo, descripcion, categoria, nivel_riesgo, enlace_informativo } =
      formData;

    // Validación básica
    if (!titulo.trim() || !descripcion.trim()) {
      setErrorMsg("Título y descripción son obligatorios.");
      return;
    }
    if (!categoria) {
      setErrorMsg("Selecciona una categoría.");
      return;
    }
    if (!nivel_riesgo) {
      setErrorMsg("Selecciona un nivel de riesgo.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("reporte").insert([
      {
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        categoria,
        nivel_riesgo,
        enlace_informativo: enlace_informativo.trim() || null,
        estado: "pendiente", // 👈 importante
        creado_por: currentUser.id,
        // aprobado_por: null -> se deja null por defecto
      },
    ]);

    if (error) {
      console.error(error);
      setErrorMsg("No se pudo crear el reporte. Intenta nuevamente.");
      setLoading(false);
      return;
    }

    setSuccessMsg("Reporte creado y enviado a revisión.");
    setFormData({
      titulo: "",
      descripcion: "",
      categoria: "",
      nivel_riesgo: "",
      enlace_informativo: "",
    });
    setLoading(false);

    // Si no quieres redirigir automáticamente, comenta esta línea:
    navigate("/myReports");
  };

  return (
    <div className="create-report-page">
      <div className="create-report-grid-overlay" />

      <div className="create-report-content">
        <header className="create-report-header">
          <div className="create-report-header-pill">
            <span className="dot" />
            Nuevo reporte
          </div>
          <h1 className="create-report-title">Crear reporte de vulnerabilidad</h1>
          <p className="create-report-subtitle">
            Completa la información de la vulnerabilidad detectada. Tu reporte
            será enviado a revisión y aparecerá como{" "}
            <strong>pendiente</strong> en la sección <strong>“Mis reportes”</strong>.
          </p>
        </header>

        <div className="create-report-card">
          {errorMsg && (
            <div className="create-report-status error">{errorMsg}</div>
          )}
          {successMsg && (
            <div className="create-report-status success">{successMsg}</div>
          )}

          <form className="create-report-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="titulo" className="form-label">
                Título del reporte
              </label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                className="form-input"
                placeholder="Ej: Inyección SQL en formulario de login"
                value={formData.titulo}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="descripcion" className="form-label">
                Descripción detallada
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                className="form-textarea"
                placeholder="Describe el contexto, pasos para reproducir, impacto potencial, etc."
                value={formData.descripcion}
                onChange={handleChange}
                disabled={loading}
                rows={5}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="categoria" className="form-label">
                  Categoría
                </label>
                <select
                  id="categoria"
                  name="categoria"
                  className="form-select"
                  value={formData.categoria}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="">Selecciona una categoría</option>
                  {CATEGORIAS.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="nivel_riesgo" className="form-label">
                  Nivel de riesgo
                </label>
                <select
                  id="nivel_riesgo"
                  name="nivel_riesgo"
                  className="form-select"
                  value={formData.nivel_riesgo}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="">Selecciona un nivel</option>
                  {NIVELES_RIESGO.map((nivel) => (
                    <option key={nivel.value} value={nivel.value}>
                      {nivel.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label
                htmlFor="enlace_informativo"
                className="form-label form-label-optional"
              >
                Enlace informativo (opcional)
              </label>
              <input
                type="url"
                id="enlace_informativo"
                name="enlace_informativo"
                className="form-input"
                placeholder="https://ejemplo.com/detalles-de-la-vulnerabilidad"
                value={formData.enlace_informativo}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="form-footer">
              <span className="form-hint">
                Al enviar, el reporte se marcará como{" "}
                <strong>pendiente</strong> hasta que un administrador lo revise.
              </span>

              <button
                type="submit"
                className="form-submit-btn"
                disabled={loading}
              >
                {loading ? "Enviando..." : "Enviar reporte"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateReport;
