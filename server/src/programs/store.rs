use diesel::dsl::{count, max};
use diesel::{
    ExpressionMethods, NullableExpressionMethods, OptionalExtension, QueryDsl, QueryResult,
    Queryable,
};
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

/// A program with everything its page shows.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Program {
    id: Uuid,
    name: String,
    language: String,
    /// Newest first.
    versions: Vec<Version>,
}

/// A version without its tape and screenshot.
#[derive(Queryable, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Version {
    number: i32,
    listing: String,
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

/// The program with all its versions, or `None` when there is none with this ID.
pub async fn find(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<Option<Program>> {
    let Some((name, language)) = programs::table
        .find(id)
        .select((programs::name, programs::language))
        .first(conn)
        .await
        .optional()?
    else {
        return Ok(None);
    };
    let versions = program_versions::table
        .filter(program_versions::program_id.eq(id))
        .order(program_versions::number.desc())
        .select((
            program_versions::number,
            program_versions::listing,
            program_versions::submitted_at,
        ))
        .load(conn)
        .await?;
    Ok(Some(Program {
        id,
        name,
        language,
        versions,
    }))
}
