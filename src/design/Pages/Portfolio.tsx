import type { PortfolioType } from "@/types";
import { Container, Separator } from "@chakra-ui/react";
import { Fragment } from "react";
import Bottom from "../Organisms/Bottom";
import ContentCard from "../Organisms/ContentCard";
import Header from "../Organisms/Header";

export default function Portfolio({ props }: { props: PortfolioType }) {
    const { title, copyright, contents } = props;
    return (
        <Container maxW="60ch" padding="20px">
            <Header title={title} />
            {contents.map((content) => (
                <Fragment key={content.title}>
                    <ContentCard props={content} />
                    <Separator />
                </Fragment>
            ))}
            <Bottom copyright={copyright} />
        </Container>
    )
}
