use laravel::config::mail::MailerConfig;
use laravel::cookie::EncryptCookies;
use laravel::foundation::ApplicationBuilder;
use laravel::http::middleware::PreventRequestForgery;
use laravel::session::StartSession;
use laravel::{Application, model};

use crate::http::middleware::example_middleware;
use crate::mail::Smtp;
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_config(|config, env| {
            config.mail.add_mailer(
                "smtp",
                MailerConfig::custom("smtp").settings(Smtp {
                    host: env.get("MAIL_HOST").unwrap_or_else(|| "127.0.0.1".to_owned()),
                    port: env.get("MAIL_PORT").unwrap_or(1025),
                }),
            );
        })
        .with_services(|app| {
            app.mail().extend("smtp", async |_app, definition| {
                Ok(definition.settings::<Smtp>()?.clone())
            });
        })
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.trust_proxies(["127.0.0.1", "::1"]);
            middleware.web(|web| {
                web.append(example_middleware);
            });
            middleware.api(|api| {
                api.append(EncryptCookies::default())
                    .append(StartSession)
                    .append(PreventRequestForgery::new().allow_same_site());
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
