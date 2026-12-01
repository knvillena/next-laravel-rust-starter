use laravel::prelude::*;

use crate::http::handlers::auth;

pub fn routes(route: &mut Router) {
    route.get("/login", auth::show_login);
    route.get("/email/verify/{id}/{hash}", auth::verify_email);

    route.fallback(async || laravel::abort(404));
}
