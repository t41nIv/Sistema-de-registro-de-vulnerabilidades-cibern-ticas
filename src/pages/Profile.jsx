import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { getCurrentUser } from "../utils/auth";
import "./Profile.css";

const Profile = () => {
  const [currentUser] = useState(() => getCurrentUser());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    rol: "",
    creado_en: "",
    activo: true,
  });

  const isAdmin = currentUser?.rol === "admin";

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setErrorMsg("");

      if (!currentUser || !currentUser.id) {
        setErrorMsg("No se encontró una sesión activa.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("usuario")
        .select("id, email, rol, creado_en, activo")
        .eq("id", currentUser.id)
        .single();

      if (error) {
        console.error(error);
        setErrorMsg("No se pudo cargar la información del perfil.");
        setLoading(false);
        return;
      }

      setFormData({
        email: data.email,
        rol: data.rol,
        creado_en: data.creado_en,
        activo: data.activo,
      });

      setLoading(false);
    };

    fetchProfile();
  }, [currentUser]);

  const formatFecha = (fecha) => {
    if (!fecha) return "";
    return new Date(fecha).toLocaleString("es-MX", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!currentUser || !currentUser.id) {
      setErrorMsg("No se encontró una sesión activa.");
      return;
    }

    if (!formData.email.trim()) {
      setErrorMsg("El email no puede estar vacío.");
      return;
    }

    setSaving(true);

    // Campos que se pueden actualizar
    const payload = {
      email: formData.email.trim(),
      activo: formData.activo,
    };

    // Solo permitir cambiar rol si es admin
    if (isAdmin && formData.rol) {
      payload.rol = formData.rol;
    }

    const { error } = await supabase
      .from("usuario")
      .update(payload)
      .eq("id", currentUser.id);

    if (error) {
      console.error(error);
      if (error.code === "23505") {
        // unique_violation en Postgres
        setErrorMsg("Este email ya está siendo utilizado por otro usuario.");
      } else {
        setErrorMsg("No se pudieron guardar los cambios.");
      }
      setSaving(false);
      return;
    }

    // Actualizar currentUser en localStorage (email/rol)
    try {
      const updatedUser = {
        ...currentUser,
        email: payload.email,
        rol: payload.rol ?? currentUser.rol,
      };
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
    } catch (err) {
      console.warn("No se pudo actualizar currentUser en localStorage", err);
    }

    setSuccessMsg("Perfil actualizado correctamente.");
    setSaving(false);
  };

  if (!currentUser) {
    return (
      <div className="profile-page">
        <div className="profile-grid-overlay" />
        <div className="profile-content">
          <div className="profile-card">
            <p className="profile-status error">
              No se encontró una sesión activa. Inicia sesión para ver tu perfil.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-grid-overlay" />

      <div className="profile-content">
        <header className="profile-header">
          <div className="profile-header-pill">
            <span className="dot" />
            Perfil de usuario
          </div>
          <h1 className="profile-title">Información de tu cuenta</h1>
          <p className="profile-subtitle">
            Revisa y actualiza los datos principales de tu cuenta. Los cambios se
            guardan directamente en la base de datos.
          </p>
        </header>

        <div className="profile-card">
          {loading ? (
            <p className="profile-status">Cargando información del perfil...</p>
          ) : (
            <>
              {errorMsg && (
                <div className="profile-status error">{errorMsg}</div>
              )}
              {successMsg && (
                <div className="profile-status success">{successMsg}</div>
              )}

              <form className="profile-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-input"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={saving}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="rol" className="form-label">
                      Rol
                    </label>
                    <select
                      id="rol"
                      name="rol"
                      className="form-select"
                      value={formData.rol}
                      onChange={handleChange}
                      disabled={saving || !isAdmin}
                    >
                      <option value="usuario">Usuario</option>
                      <option value="admin">Admin</option>
                    </select>
                    {!isAdmin && (
                      <p className="field-hint">
                        Solo un administrador puede cambiar tu rol.
                      </p>
                    )}
                  </div>

                  <div className="form-group">
                    <span className="form-label">Estado de la cuenta</span>
                    <label className="toggle-wrapper">
                      <input
                        type="checkbox"
                        name="activo"
                        checked={formData.activo}
                        onChange={handleChange}
                        disabled={saving || !isAdmin}
                      />
                      <span className="toggle-visual">
                        <span className="toggle-knob" />
                      </span>
                      <span className="toggle-text">
                        {formData.activo ? "Activa" : "Inactiva"}
                      </span>
                    </label>
                    {!isAdmin && (
                      <p className="field-hint">
                        Solo un administrador puede desactivar tu cuenta.
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Fecha de registro</label>
                  <div className="form-static">
                    {formatFecha(formData.creado_en)}
                  </div>
                </div>

                <div className="profile-form-footer">
                  <span className="form-hint">
                    Si cambias tu email, se actualizará también la sesión actual.
                  </span>
                  <button
                    type="submit"
                    className="form-submit-btn"
                    disabled={saving}
                  >
                    {saving ? "Guardando..." : "Guardar cambios"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
    