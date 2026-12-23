import { Container, Link, Text } from "@chakra-ui/react";

export default function Bottom({ copyright }: { copyright: string }) {
  return (
    <Container>
      <Text textAlign="center">
        <Link href="/about-games/" color="blue.600" textDecoration="underline">ゲームのプライバシーとクレジット</Link>
      </Text>
      <Text textAlign="center">2022-{new Date().getFullYear()} &copy; {copyright}</Text>
    </Container>
  )
}
