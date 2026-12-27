use std::time::Duration;

use axum::extract::{FromRef, FromRequestParts};
use axum::http::request::Parts;
use bb8::ErrorSink;
use diesel_async::pooled_connection::bb8::{Pool, PooledConnection};
use diesel_async::pooled_connection::{AsyncDieselConnectionManager, PoolError};
use diesel_async::{AsyncMigrationHarness, AsyncPgConnection};
use diesel_migrations::{EmbeddedMigrations, MigrationHarness, embed_migrations};

use crate::error::AppError;

pub type DbPool = Pool<AsyncPgConnection>;

const MIGRATIONS: EmbeddedMigrations = embed_migrations!();

/// Builds the pool. Connections are opened on first use. A checkout retries
/// until the timeout, which is shorter than the `--healthcheck` probe's, so
/// `/healthz` answers 503 before the probe gives up.
pub async fn connect(database_url: &str) -> Result<DbPool, PoolError> {
    let manager = AsyncDieselConnectionManager::<AsyncPgConnection>::new(database_url);
    Pool::builder()
        .max_size(5)
        .connection_timeout(Duration::from_secs(3))
        .error_sink(Box::new(LogConnectionErrors))
        .build(manager)
        .await
}

/// Logs why a connection failed. The pool reports only a timeout to the caller,
/// which would hide, for example, a wrong password.
#[derive(Debug, Clone, Copy)]
struct LogConnectionErrors;

impl ErrorSink<PoolError> for LogConnectionErrors {
    fn sink(&self, error: PoolError) {
        tracing::warn!(%error, "database connection failed");
    }

    fn boxed_clone(&self) -> Box<dyn ErrorSink<PoolError>> {
        Box::new(*self)
    }
}

/// Runs the migrations not applied yet. They are forward-only. Diesel's
/// migration runner is synchronous, so the harness blocks this worker thread
/// while it runs, which is fine once at startup on the multi-threaded runtime.
pub async fn migrate(pool: &DbPool) -> Result<(), AppError> {
    let conn = pool.get_owned().await?;
    AsyncMigrationHarness::new(conn)
        .run_pending_migrations(MIGRATIONS)
        .map(|_| ())
        .map_err(AppError::Internal)
}

/// A pooled connection for one request. Extract it after the role extractor,
/// so an unauthorized request never takes a connection.
pub struct DbConn(pub PooledConnection<'static, AsyncPgConnection>);

impl<S> FromRequestParts<S> for DbConn
where
    DbPool: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request_parts(_: &mut Parts, state: &S) -> Result<Self, AppError> {
        Ok(Self(DbPool::from_ref(state).get_owned().await?))
    }
}
