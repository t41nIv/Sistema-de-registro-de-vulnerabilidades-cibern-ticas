import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient"; 
import "./Dashboard.css";

const Dashboard = () => {
  const [stats, setStats] = useState({
    pendingReports: 0,
    approvedReports: 0,
    totalUsers: 0,
    totalAdmins: 0,
  });
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setErrorMsg("");

      try {
        const [
          { count: pendingCount, error: pendingError },
          { count: approvedCount, error: approvedError },
          { count: usersCount, error: usersError },
          { count: adminsCount, error: adminsError },
        ] = await Promise.all([
          supabase
            .from("reporte")
            .select("*", { count: "exact", head: true })
            .eq("estado", "pendiente"),
          supabase
            .from("reporte")
            .select("*", { count: "exact", head: true })
            .eq("estado", "aprobado"),
          supabase.from("usuario").select("*", { count: "exact", head: true }),
          supabase
            .from("usuario")
            .select("*", { count: "exact", head: true })
            .eq("rol", "admin"),
        ]);

        if (pendingError || approvedError || usersError || adminsError) {
          throw (
            pendingError ||
            approvedError ||
            usersError ||
            adminsError ||
            new Error("Error al consultar estadísticas")
          );
        }

        setStats({
          pendingReports: pendingCount || 0,
          approvedReports: approvedCount || 0,
          totalUsers: usersCount || 0,
          totalAdmins: adminsCount || 0,
        });
      } catch (err) {
        console.error(err);
        setErrorMsg("Hubo un problema al cargar las estadísticas.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const {
    pendingReports,
    approvedReports,
    totalUsers,
    totalAdmins,
  } = stats;

  const totalReports = pendingReports + approvedReports;
  const pendingPercent =
    totalReports > 0 ? Math.round((pendingReports / totalReports) * 100) : 0;
  const approvedPercent =
    totalReports > 0 ? Math.round((approvedReports / totalReports) * 100) : 0;

  const regularUsers = totalUsers - totalAdmins < 0 ? 0 : totalUsers - totalAdmins;
  const usersTotalForChart = totalUsers || 1; // evitar división entre 0
  const adminsPercent = Math.round((totalAdmins / usersTotalForChart) * 100);
  const regularUsersPercent = Math.round(
    (regularUsers / usersTotalForChart) * 100
  );

  return (
    <div className="dashboard">
      <div className="dashboard-grid-overlay" />

      <div className="dashboard-inner">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Panel de métricas</h1>
            <p className="dashboard-subtitle">
              Vista rápida del estado del sistema y los reportes.
            </p>
          </div>
          <div className="dashboard-pill">
            <span className="pill-dot" />
            Actualizado en tiempo real
          </div>
        </header>

        {errorMsg && (
          <div className="dashboard-message dashboard-message-error">
            {errorMsg}
          </div>
        )}

        {loading && !errorMsg && (
          <div className="dashboard-message">Cargando datos...</div>
        )}

        {/* Tarjetas de KPIs */}
        <section className="dashboard-stats-grid">
          <article className="dashboard-card">
            <p className="card-label">Reportes pendientes</p>
            <p className="card-value">{pendingReports}</p>
            <p className="card-helper">Pendientes de revisión/aprobación</p>
          </article>

          <article className="dashboard-card">
            <p className="card-label">Reportes aprobados</p>
            <p className="card-value">{approvedReports}</p>
            <p className="card-helper">Reportes ya validados</p>
          </article>

          <article className="dashboard-card">
            <p className="card-label">Usuarios totales</p>
            <p className="card-value">{totalUsers}</p>
            <p className="card-helper">Cuentas registradas en el sistema</p>
          </article>

          <article className="dashboard-card">
            <p className="card-label">Administradores</p>
            <p className="card-value">{totalAdmins}</p>
            <p className="card-helper">Cuentas con rol de admin</p>
          </article>
        </section>

        {/* “Gráficas” con barras proporcionales */}
        <section className="dashboard-charts">
          {/* Distribución de reportes */}
          <article className="dashboard-chart-card">
            <header className="chart-header">
              <h2 className="chart-title">Distribución de reportes</h2>
              <p className="chart-caption">
                Pendientes vs aprobados ({totalReports} en total)
              </p>
            </header>

            <div className="chart-bars">
              <div className="chart-row">
                <div className="chart-row-label">
                  Pendientes
                  <span className="chart-row-badge chart-badge-pending" />
                </div>
                <div className="chart-row-value">
                  {pendingReports} ({pendingPercent}%)
                </div>
              </div>
              <div className="chart-bar">
                <div
                  className="chart-bar-fill chart-bar-fill-pending"
                  style={{ width: `${pendingPercent}%` }}
                />
              </div>

              <div className="chart-row">
                <div className="chart-row-label">
                  Aprobados
                  <span className="chart-row-badge chart-badge-approved" />
                </div>
                <div className="chart-row-value">
                  {approvedReports} ({approvedPercent}%)
                </div>
              </div>
              <div className="chart-bar">
                <div
                  className="chart-bar-fill chart-bar-fill-approved"
                  style={{ width: `${approvedPercent}%` }}
                />
              </div>
            </div>
          </article>

          {/* Distribución de usuarios */}
          <article className="dashboard-chart-card">
            <header className="chart-header">
              <h2 className="chart-title">Distribución de usuarios</h2>
              <p className="chart-caption">
                Usuarios regulares vs administradores
              </p>
            </header>

            <div className="chart-bars">
              <div className="chart-row">
                <div className="chart-row-label">
                  Usuarios
                  <span className="chart-row-badge chart-badge-users" />
                </div>
                <div className="chart-row-value">
                  {regularUsers} ({regularUsersPercent}%)
                </div>
              </div>
              <div className="chart-bar">
                <div
                  className="chart-bar-fill chart-bar-fill-users"
                  style={{ width: `${regularUsersPercent}%` }}
                />
              </div>

              <div className="chart-row">
                <div className="chart-row-label">
                  Admins
                  <span className="chart-row-badge chart-badge-admins" />
                </div>
                <div className="chart-row-value">
                  {totalAdmins} ({adminsPercent}%)
                </div>
              </div>
              <div className="chart-bar">
                <div
                  className="chart-bar-fill chart-bar-fill-admins"
                  style={{ width: `${adminsPercent}%` }}
                />
              </div>
            </div>
          </article>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
