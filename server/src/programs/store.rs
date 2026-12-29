use base64::Engine;
use base64::engine::general_purpose::STANDARD;
use diesel::dsl::{auto_type, exists, not};
use diesel::upsert::excluded;
use diesel::{
    AsChangeset, ExpressionMethods, OptionalEmptyChangesetExtension, OptionalExtension, QueryDsl,
    QueryResult, Queryable,
};
use diesel_async::{AsyncConnection, AsyncPgConnection, RunQueryDsl};
use serde::{Serialize, Serializer};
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
    /// Also the latest version's number, as versions are never deleted.
    version_count: i32,
    /// When the latest version was submitted.
    #[serde(with = "time::serde::rfc3339")]
    submitted_at: OffsetDateTime,
    /// Whether the latest version has one.
    has_screenshot: bool,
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
    has_screenshot: bool,
    has_tape: bool,
}

/// A program as a device lists and opens it, with its latest version.
#[derive(Queryable, Serialize)]
pub struct LibraryProgram {
    id: Uuid,
    name: String,
    language: String,
    favorite: bool,
    listing: String,
    /// A TAP file, in base64.
    #[serde(serialize_with = "base64")]
    tape: Option<Vec<u8>>,
}

fn base64<S: Serializer>(file: &Option<Vec<u8>>, serializer: S) -> Result<S::Ok, S::Error> {
    file.as_ref()
        .map(|content| STANDARD.encode(content))
        .serialize(serializer)
}

diesel::alias! {
    const NEWER: Alias<Newer> = program_versions as newer;
}

/// Whether a program's joined version is its latest.
#[auto_type]
fn is_latest() -> _ {
    let same_program = NEWER.field(program_versions::program_id).eq(programs::id);
    let higher_number = NEWER
        .field(program_versions::number)
        .gt(program_versions::number);
    not(exists(NEWER.filter(same_program).filter(higher_number)))
}

/// The favorites, the most recently submitted first.
pub async fn list(conn: &mut AsyncPgConnection) -> QueryResult<Vec<ProgramSummary>> {
    programs::table
        .inner_join(program_versions::table)
        .filter(programs::favorite)
        .filter(is_latest())
        .select((
            programs::id,
            programs::name,
            programs::language,
            program_versions::number,
            program_versions::submitted_at,
            program_versions::screenshot.is_not_null(),
        ))
        .order((program_versions::submitted_at.desc(), programs::name))
        .load(conn)
        .await
}

/// Every program by name, favorite or not.
pub async fn library(conn: &mut AsyncPgConnection) -> QueryResult<Vec<LibraryProgram>> {
    programs::table
        .inner_join(program_versions::table)
        .filter(is_latest())
        .select((
            programs::id,
            programs::name,
            programs::language,
            programs::favorite,
            program_versions::listing,
            program_versions::tape,
        ))
        .order(programs::name)
        .load(conn)
        .await
}

/// Marks the program as favorite or removes its mark. False when no program has this ID.
pub async fn set_favorite(
    conn: &mut AsyncPgConnection,
    id: Uuid,
    favorite: bool,
) -> QueryResult<bool> {
    let updated = diesel::update(programs::table.find(id))
        .set(programs::favorite.eq(favorite))
        .execute(conn)
        .await?;
    Ok(updated > 0)
}

/// The program with all its versions, or `None` when no favorite has this ID.
pub async fn find(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<Option<Program>> {
    let Some((name, language)) = programs::table
        .find(id)
        .filter(programs::favorite)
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
            program_versions::screenshot.is_not_null(),
            program_versions::tape.is_not_null(),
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

/// The version's PNG, or `None` when it has none or no favorite has this version.
pub async fn screenshot(
    conn: &mut AsyncPgConnection,
    program_id: Uuid,
    number: i32,
) -> QueryResult<Option<Vec<u8>>> {
    program_versions::table
        .inner_join(programs::table)
        .filter(programs::favorite)
        .filter(program_versions::program_id.eq(program_id))
        .filter(program_versions::number.eq(number))
        .select(program_versions::screenshot)
        .first(conn)
        .await
        .optional()
        .map(Option::flatten)
}

/// The version's TAP file, or `None` when it has none or no favorite has this version.
pub async fn tape(
    conn: &mut AsyncPgConnection,
    program_id: Uuid,
    number: i32,
) -> QueryResult<Option<Vec<u8>>> {
    program_versions::table
        .inner_join(programs::table)
        .filter(programs::favorite)
        .filter(program_versions::program_id.eq(program_id))
        .filter(program_versions::number.eq(number))
        .select(program_versions::tape)
        .first(conn)
        .await
        .optional()
        .map(Option::flatten)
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

/// Stores the submission and marks its program as favorite, because a device
/// sends what the owner shall see.
pub async fn submit_as_favorite(
    conn: &mut AsyncPgConnection,
    submission: &Submission,
) -> QueryResult<Stored> {
    conn.transaction(async |conn| {
        let stored = submit(conn, submission).await?;
        diesel::update(programs::table)
            .filter(programs::language.eq(submission.language.as_str()))
            .filter(programs::name.eq(&submission.name))
            .set(programs::favorite.eq(true))
            .execute(conn)
            .await?;
        Ok(stored)
    })
    .await
}

/// Adds the submission as the program's next version. If its listing is the
/// latest version's, only the files it carries replace that version's. A new
/// program is no favorite, and an existing one keeps its mark.
pub async fn submit(conn: &mut AsyncPgConnection, submission: &Submission) -> QueryResult<Stored> {
    let files = Files {
        tape: submission.tape.as_deref(),
        screenshot: submission.screenshot.as_deref(),
    };
    conn.transaction(async |conn| {
        // The update changes nothing, but returns the ID of an existing program
        // and locks its row until the commit, so no other submission takes the
        // same number.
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
