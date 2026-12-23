import { CardType } from "@/types";
import { Card, Heading, Image, List, Stack, Text } from "@chakra-ui/react";


export default function ContentCard({ props }: { props: CardType }) {
    const { tag, title, imagePath, imageCaption, contents } = props;
    return (
        <Card.Root variant="elevated" margin="5px">
            <Card.Body>
                <Heading size="md">{title}</Heading>
                {tag === "image" &&
                    <Stack>
                        {imagePath && imageCaption &&
                            <Image src={imagePath} alt={imageCaption} />
                        }
                        {contents.map((content, index) => (<Text key={index}>{content}</Text>))}
                    </Stack>
                }
                {tag === "list" &&
                    <List.Root variant="plain">
                        {contents.map((content, index) => (<List.Item key={index}>{content}</List.Item>))}
                    </List.Root>
                }
            </Card.Body>
        </Card.Root>
    )
}
