use diesel::dsl::{count, max};
use diesel::upsert::excluded;
use diesel::{
    AsChangeset, ExpressionMethods, NullableExpressionMethods, OptionalEmptyChangesetExtension,
    OptionalExtension, QueryDsl, QueryResult, Queryable,
};
use diesel_async::{AsyncConnection, AsyncPgConnection, RunQueryDsl};
use serde::Serialize;
use time::OffsetDateTime;
use uuid::Uuid;

use super::submission::Submission;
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

/// What a submission did, with the number of the version that now holds it.
pub enum Stored {
    NewVersion(i32),
    Unchanged(i32),
}

/// The files a submission carries. `None` leaves the stored one as it is.
#[derive(AsChangeset)]
#[diesel(table_name = program_versions)]
struct Files<'a> {
    tape: Option<&'a [u8]>,
    screenshot: Option<&'a [u8]>,
}

/// Adds the submission as the program's next version. If its listing is the
/// latest version's, only the files it carries replace that version's.
pub async fn submit(conn: &mut AsyncPgConnection, submission: &Submission) -> QueryResult<Stored> {
    let files = Files {
        tape: submission.tape.as_deref(),
        screenshot: submission.screenshot.as_deref(),
    };
    conn.transaction(async |conn| {
        // The update changes nothing, but unlike DO NOTHING it locks the row
        // until the commit, so no other submission takes the same number.
        let program_id: Uuid = diesel::insert_into(programs::table)
            .values((
                programs::name.eq(&submission.name),
                programs::language.eq(submission.language.as_str()),
            ))
            .on_conflict((programs::language, programs::name))
            .do_update()
            .set(programs::name.eq(excluded(programs::name)))
            .returning(programs::id)
            .get_result(conn)
            .await?;
        let latest: Option<(Uuid, i32, bool)> = program_versions::table
            .filter(program_versions::program_id.eq(program_id))
            .order(program_versions::number.desc())
            .select((
                program_versions::id,
                program_versions::number,
                program_versions::listing.eq(&submission.listing),
            ))
            .first(conn)
            .await
            .optional()?;

        if let Some((version_id, number, true)) = latest {
            diesel::update(program_versions::table.find(version_id))
                .set(files)
                .execute(conn)
                .await
                .optional_empty_changeset()?;
            return Ok(Stored::Unchanged(number));
        }
        let number = latest.map_or(1, |(_, number, _)| number + 1);
        diesel::insert_into(program_versions::table)
            .values((
                program_versions::program_id.eq(program_id),
                program_versions::number.eq(number),
                program_versions::listing.eq(&submission.listing),
                program_versions::tape.eq(files.tape),
                program_versions::screenshot.eq(files.screenshot),
            ))
            .execute(conn)
            .await?;
        Ok(Stored::NewVersion(number))
    })
    .await
}
