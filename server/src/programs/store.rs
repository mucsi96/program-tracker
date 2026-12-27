use diesel::dsl::{count, max};
use diesel::{ExpressionMethods, NullableExpressionMethods, QueryDsl, QueryResult, Queryable};
use diesel_async::{AsyncPgConnection, RunQueryDsl};
use serde::Serialize;
use time::OffsetDateTime;
use uuid::Uuid;

use crate::schema::program_tracker::{program_versions, programs};

/// A program in the list, without its listings.
#[derive(Queryable, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProgramSummary {
    id: Uuid,
    name: String,
    language: String,
    version_count: i64,
    /// When the latest version was submitted.
    #[serde(with = "time::serde::rfc3339")]
    submitted_at: OffsetDateTime,
}

/// The most recently submitted program first.
pub async fn list(conn: &mut AsyncPgConnection) -> QueryResult<Vec<ProgramSummary>> {
    // Every group has a version, so its latest submission is never null.
    let submitted_at = max(program_versions::submitted_at).assume_not_null();
    programs::table
        .inner_join(program_versions::table)
        .group_by(programs::id)
        .select((
            programs::id,
            programs::name,
            programs::language,
            count(program_versions::id),
            submitted_at,
        ))
        .order((submitted_at.desc(), programs::name))
        .load(conn)
        .await
}
