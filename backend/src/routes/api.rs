use laravel::auth::Authenticate;
use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::auth;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.post("/register", auth::register);
    route.post("/login", auth::login);
    route.post("/forgot-password", auth::forgot_password);
    route.post("/reset-password", auth::reset_password);

    route.middleware(Authenticate).group(|route| {
        route.get("/user", auth::user);
        route.post("/logout", auth::logout);
        route.post("/email/verification-notification", auth::send_verification);
    });
}
