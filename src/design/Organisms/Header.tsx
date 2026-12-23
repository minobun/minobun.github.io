import { Container, Heading } from "@chakra-ui/react";

export default function Header({ title }: { title: string }) {
    return (
        <Container>
            <Heading textAlign="center" size={{ base: "3xl", md: "4xl" }}>{title}</Heading>
        </Container>
    );
}
