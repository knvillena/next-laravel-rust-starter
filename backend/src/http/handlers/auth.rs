use laravel::auth::{Auth, Authenticated, EmailVerification, Passwords, ResetPasswordEmail};
use laravel::config::Section;
use laravel::hash::Password;
use laravel::http::{Created, NoContent};
use laravel::mail;
use laravel::prelude::*;
use laravel::validation::Validate;
use percent_encoding::{NON_ALPHANUMERIC, utf8_percent_encode};
use serde::Deserialize;
use serde_json::{Value, json};

use crate::config::services::Frontend;
use crate::models::User;

#[derive(Deserialize, Validate)]
#[validate(anyone)]
pub struct Register {
    #[validate(required)]
    name: String,
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, min_length(8), confirmed)]
    password: Password,
}

#[derive(Deserialize, Validate)]
#[validate(anyone)]
pub struct Login {
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

#[derive(Deserialize, Validate)]
#[validate(anyone)]
pub struct ForgotPassword {
    #[validate(required, email)]
    email: String,
}

#[derive(Deserialize, Validate)]
#[validate(anyone)]
pub struct ResetPassword {
    #[validate(required)]
    token: String,
    #[validate(required, email)]
    email: String,
    #[validate(required, min_length(8), confirmed)]
    password: Password,
}

pub async fn register(
    auth: Auth<User>,
    verification: EmailVerification<User>,
    Valid(form): Valid<Register>,
) -> laravel::Result<Created<User>> {
    let user = laravel::model::create!(User {
        name: form.name,
        email: form.email,
        password: form.password,
    })
    .await?;
    auth.login(&user).await?;
    verification.send_link(&user).await?;

    Ok(Created(user))
}

pub async fn login(auth: Auth<User>, Valid(form): Valid<Login>) -> laravel::Result<Json<User>> {
    let user = auth
        .attempt(&form.email, &form.password)
        .remember(form.remember)
        .await?;

    Ok(Json(user))
}

pub async fn logout(auth: Auth<User>) -> laravel::Result<NoContent> {
    auth.logout().await?;

    Ok(NoContent)
}

pub async fn user(Authenticated(user): Authenticated<User>) -> Json<User> {
    Json(user)
}

pub async fn forgot_password(
    passwords: Passwords<User>,
    frontend: Section<Frontend>,
    Valid(form): Valid<ForgotPassword>,
) -> laravel::Result<Json<Value>> {
    passwords
        .send_reset_link_with(&form.email, async |user, token| {
            let email = utf8_percent_encode(&form.email, NON_ALPHANUMERIC);
            let url = format!("{}/reset-password/{token}?email={email}", frontend.url);

            mail::to(&user).queue(ResetPasswordEmail { url, token }).await
        })
        .await?;

    Ok(Json(json!({
        "status": "If that email has an account, we've sent it a reset link."
    })))
}

pub async fn reset_password(
    passwords: Passwords<User>,
    Valid(form): Valid<ResetPassword>,
) -> laravel::Result<Json<Value>> {
    passwords.reset(&form.email, &form.token, &form.password).await?;

    Ok(Json(json!({ "status": "Your password has been reset." })))
}

pub async fn send_verification(
    Authenticated(user): Authenticated<User>,
    verification: EmailVerification<User>,
) -> laravel::Result<(StatusCode, Json<Value>)> {
    verification.send_link(&user).await?;

    Ok((
        StatusCode::ACCEPTED,
        Json(json!({ "status": "We've sent you a new verification link." })),
    ))
}

#[laravel::auth::page(verify_email)]
pub async fn verify_email(
    verification: EmailVerification<User>,
    frontend: Section<Frontend>,
) -> laravel::Result<Redirect> {
    verification.verify().await?;

    Ok(Redirect::to(format!("{}/dashboard?verified=1", frontend.url)))
}

#[laravel::auth::page(login)]
pub async fn show_login(frontend: Section<Frontend>) -> Redirect {
    Redirect::to(format!("{}/login", frontend.url))
}
