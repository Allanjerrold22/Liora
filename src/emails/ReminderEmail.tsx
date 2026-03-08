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

interface ReminderEmailProps {
  displayName?: string;
  documentName: string;
  pageNumber?: number;
  viewerUrl: string;
}

export default function ReminderEmail({
  displayName,
  documentName,
  pageNumber,
  viewerUrl,
}: ReminderEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: "Inter, system-ui, sans-serif", backgroundColor: "#ffffff" }}>
        <Container style={{ maxWidth: "480px", margin: "0 auto", padding: "32px" }}>
          <Heading style={{ fontSize: "20px", fontWeight: 600, marginBottom: "8px" }}>
            Hey{displayName ? ` ${displayName}` : ""},
          </Heading>
          <Text style={{ color: "#737373", fontSize: "14px", lineHeight: "1.6" }}>
            You left off reading <strong>{documentName}</strong>
            {pageNumber ? ` on page ${pageNumber}` : ""}.
            Ready to pick up where you stopped?
          </Text>
          <Section style={{ marginTop: "24px" }}>
            <Button
              href={viewerUrl}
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
              Continue Reading
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
