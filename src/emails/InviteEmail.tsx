import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Button,
  Section,
} from "@react-email/components";

interface InviteEmailProps {
  inviterName: string;
  roomName: string;
  documentName: string;
  inviteUrl: string;
}

export default function InviteEmail({
  inviterName,
  roomName,
  documentName,
  inviteUrl,
}: InviteEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: "Inter, system-ui, sans-serif", backgroundColor: "#ffffff" }}>
        <Container style={{ maxWidth: "480px", margin: "0 auto", padding: "32px" }}>
          <Heading style={{ fontSize: "20px", fontWeight: 600, marginBottom: "8px" }}>
            You&apos;re invited to read together!
          </Heading>
          <Text style={{ color: "#737373", fontSize: "14px", lineHeight: "1.6" }}>
            <strong>{inviterName}</strong> has invited you to join the room{" "}
            <strong>&ldquo;{roomName}&rdquo;</strong> to read{" "}
            <strong>{documentName}</strong> together on Liora Studio.
          </Text>
          <Section style={{ marginTop: "24px" }}>
            <Button
              href={inviteUrl}
              style={{
                background: "#171717",
                color: "white",
                padding: "10px 24px",
                borderRadius: "12px",
                textDecoration: "none",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              Join Room
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
