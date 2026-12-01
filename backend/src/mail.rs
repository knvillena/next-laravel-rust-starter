use laravel::mail::{Email, SentMessage, Transport};
use lettre::address::Envelope;
use lettre::{Address, AsyncSmtpTransport, AsyncTransport, Tokio1Executor};

/// Sends email over plain SMTP, such as to a local Mailpit.
#[derive(Debug, Clone)]
pub struct Smtp {
    pub host: String,
    pub port: u16,
}

impl Transport for Smtp {
    async fn send(&self, email: &Email) -> laravel::Result<SentMessage> {
        let recipients = email
            .to()
            .iter()
            .chain(email.cc())
            .chain(email.bcc())
            .map(|address| address.email().parse::<Address>())
            .collect::<Result<Vec<_>, _>>()?;
        let envelope = Envelope::new(Some(email.from().email().parse()?), recipients)?;

        AsyncSmtpTransport::<Tokio1Executor>::builder_dangerous(&self.host)
            .port(self.port)
            .build()
            .send_raw(&envelope, &email.to_mime().await?)
            .await?;

        Ok(SentMessage::default())
    }
}
